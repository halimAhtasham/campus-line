"""
Security check for a running Campus Line server.

  python scripts/security-check.py http://127.0.0.1:8081 ADMIN_USER ADMIN_PASSWORD [--stress]

Point it at a TEST copy, never at the real site: --stress deliberately triggers the rate
limits, which blocks this computer's address for 15 minutes.
"""
import json
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

base, user, password = sys.argv[1].rstrip("/"), sys.argv[2], sys.argv[3]
stress = "--stress" in sys.argv
cookies = {}
results = []


def call(method, path, body=None, headers=None, raw=None, send_cookies=True):
    headers = dict(headers or {})
    if send_cookies and cookies:
        headers["Cookie"] = "; ".join(f"{k}={v}" for k, v in cookies.items())
    data = raw if raw is not None else (None if body is None else json.dumps(body).encode())
    if data is not None:
        headers.setdefault("Content-Type", "application/json")
    request = urllib.request.Request(base + path, data=data, headers=headers, method=method)
    try:
        response = urllib.request.urlopen(request, timeout=15)
    except urllib.error.HTTPError as error:
        response = error
    for line in response.headers.get_all("Set-Cookie") or []:
        name, _, rest = line.partition("=")
        cookies[name] = rest.split(";")[0]
    return response.status, response.read().decode(errors="replace"), response.headers


def check(name, ok, detail=""):
    results.append(ok)
    print(("PASS  " if ok else "FAIL  ") + name + (f"   [{detail}]" if detail and not ok else ""))


def write(method, path, body=None, **kw):
    return call(method, path, body, headers={"X-XSRF-TOKEN": cookies.get("XSRF-TOKEN", "")}, **kw)


print("--- browser protections")
status, text, h = call("GET", "/")
csp = h.get("Content-Security-Policy", "")
check("page loads", status == 200, status)
check("content security policy blocks outside scripts", "script-src 'self'" in csp and "frame-ancestors 'none'" in csp, csp)
check("no sniffing", h.get("X-Content-Type-Options") == "nosniff")
check("cannot be put in a frame", h.get("X-Frame-Options") == "DENY")
check("referrer hidden", h.get("Referrer-Policy") == "no-referrer")
check("camera/microphone/location off", "camera=()" in (h.get("Permissions-Policy") or ""))
check("server software not announced", not h.get("Server"), h.get("Server"))
status, _, h = call("GET", "/login")
check("login page hidden from search engines", "noindex" in (h.get("X-Robots-Tag") or ""))

print("--- who can reach what (not logged in)")
status, text, h = call("GET", "/api/schedules")
check("students can read the schedule", status == 200, status)
check("schedule is cached for a short time", "max-age=20" in (h.get("Cache-Control") or ""), h.get("Cache-Control"))
for method, path in [("GET", "/api/schedules/1"), ("GET", "/api/schedules/time/10:00"), ("GET", "/api/buses"),
                     ("GET", "/api/routes"), ("GET", "/api/admin/users"), ("GET", "/api/auth/me")]:
    check(f"{method} {path} refused", call(method, path)[0] in (401, 403), call(method, path)[0])
for method, path in [("POST", "/api/schedules"), ("PUT", "/api/schedules/1"), ("DELETE", "/api/schedules/1"),
                     ("POST", "/api/buses"), ("POST", "/api/admin/users")]:
    check(f"{method} {path} refused", call(method, path, {})[0] in (401, 403))
check("old Basic-auth login no longer works",
      call("GET", "/api/admin/count", headers={"Authorization": "Basic YWRtaW46YWRtaW4xMjM="})[0] == 401)

print("--- login")
status, text, h = call("POST", "/api/auth/login", {"username": user, "password": "wrong"})
check("wrong password refused", status == 401, status)
check("error does not say which part was wrong", "Wrong username or password" in text)
status, text, h = call("POST", "/api/auth/login", {"username": user, "password": password})
check("correct password accepted", status == 200, text[:80])
flags = " ".join(x.lower() for x in (h.get_all("Set-Cookie") or []) if x.startswith("CLSESSION"))
check("session cookie hidden from scripts", "httponly" in flags, flags)
check("session cookie never sent from other sites", "samesite=strict" in flags, flags)
check("session cookie HTTPS-only (production profile)", "secure" in flags, flags)
check("API answers are never cached", "no-store" in (call("GET", "/api/admin/count")[2].get("Cache-Control") or ""))
check("logged in: admin data reachable", call("GET", "/api/buses")[0] == 200)

print("--- forged requests and bad input (logged in)")
check("change without CSRF token refused", call("POST", "/api/buses", {"busNumber": "Z1", "busName": "x"})[0] == 403)
check("change with a wrong token refused", call("POST", "/api/buses", {"busNumber": "Z1", "busName": "x"}, headers={"X-XSRF-TOKEN": "forged"})[0] == 403)
check("short password refused", write("POST", "/api/admin/users", {"username": "audit-x", "password": "short"})[0] == 400)
check("bad username refused", write("POST", "/api/admin/users", {"username": "a b<script>", "password": "long-enough-123"})[0] == 400)
check("over-long bus name refused", write("POST", "/api/buses", {"busNumber": "Z1", "busName": "x" * 500})[0] == 400)
status, text, _ = write("POST", "/api/buses", raw=b"{not json")
check("broken JSON gives a clean error", status == 400 and "Exception" not in text and "at com." not in text, text[:120])
check("oversized request refused", write("POST", "/api/buses", raw=b'{"busName":"' + b"a" * 30000 + b'"}')[0] == 413)
status, text, _ = call("GET", "/api/nothing-here")
check("unknown address leaks nothing", "Exception" not in text and "at com." not in text and "springframework" not in text, text[:120])
check("a valid change goes through", write("POST", "/api/buses", {"busNumber": "AUDIT-1", "busName": "Audit bus"})[0] == 200)
buses = json.loads(call("GET", "/api/buses")[1])
for b in buses:
    if b["busNumber"] == "AUDIT-1":
        write("DELETE", f"/api/buses/{b['id']}")

print("--- logout")
check("logout works", write("POST", "/api/auth/logout")[0] == 204)
check("old session is dead after logout", call("GET", "/api/buses")[0] == 401)

if stress:
    print("--- rate limits (this blocks this computer's address for a while)")
    cookies.clear()
    codes = [call("POST", "/api/auth/login", {"username": user, "password": f"guess{i}"})[0] for i in range(12)]
    check("repeated wrong passwords get blocked", 429 in codes and codes[:8] == [401] * 8, codes)
    status, text, h = call("POST", "/api/auth/login", {"username": user, "password": password})
    check("even the right password is blocked during the lockout", status == 429, status)
    check("blocked answer says when to retry", bool(h.get("Retry-After")))
    # a burst, so it lands inside one counting minute
    def burst(path, count):
        with ThreadPoolExecutor(16) as pool:
            return list(pool.map(lambda _: call("GET", path, send_cookies=False)[0], range(count)))

    codes = burst("/api/schedules", 700)
    check("schedule flooding is limited", 200 in codes and 429 in codes, sorted(set(codes)))
    codes = burst("/login", 900)
    check("page flooding is limited", 200 in codes and 429 in codes, sorted(set(codes)))

print()
print(f"{sum(results)} of {len(results)} checks passed")
sys.exit(0 if all(results) else 1)
