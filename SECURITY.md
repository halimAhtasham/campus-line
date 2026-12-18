# Security notes: Campus Line

## What is protected
- **Login:** cookie session (`CLSESSION`: HttpOnly, SameSite=Strict, Secure in prod, 30 min). No passwords stored in the browser.
- **CSRF:** every change request needs the `X-XSRF-TOKEN` header.
- **Access:** the only public API is `GET /api/schedules`. Everything else under `/api/**` needs an admin.
- **Passwords:** bcrypt, 10 to 72 characters. Same error for wrong name or wrong password.
- **Input:** length limits, username pattern, duplicate bus numbers refused, bodies over 20,000 bytes get 413.
- **Errors:** no stack traces or internal details are returned.
- **Headers:** CSP, X-Frame-Options DENY, no-referrer, Permissions-Policy, HSTS; admin pages and API are `noindex` and not cached.
- **Audit log:** admin creation, password changes, resets and deletions are logged.

## Rate limits (per IP, per minute)
| Area | Limit |
|---|---|
| Login | 20 attempts; 8 wrong passwords block the address for 15 minutes |
| Admin changes | 60 |
| API reads | 300 |
| Pages and static files | 600 |

Over the limit: HTTP 429 with `Retry-After`.

## Known limits
- Limits are in memory, per IP, one server. Fixed windows allow a burst of about 2x at a window edge. Shared campus Wi-Fi is why the numbers are generous.
- No per-username lockout (deliberate, so nobody can lock the real admin out).
- Google Fonts is loaded from Google (allowed in the CSP).
- The Docker build and the TiDB connection were not tested here.

## Checking
`python scripts/security-check.py <base-url> <admin-user> <admin-password> [--stress]`
Last result: 41/41 without `--stress`, 46/46 with it. Use `--stress` only on a test copy.

## Before sharing the code
- Never commit `application-local.properties`.
- Delete `.ui-backup/` (it holds old password hashes).
- Set a strong `APP_ADMIN_PASSWORD` (10+ characters), then remove it after the first start.
