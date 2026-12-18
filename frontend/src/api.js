const BASE = "/api";

// The login lives in a cookie the browser keeps private. Changes also send the CSRF token
// from the other cookie, which proves the request comes from this website.
const csrfToken = () => {
    const cookie = document.cookie.split("; ").find((c) => c.startsWith("XSRF-TOKEN="));
    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
};

export async function api(path, { method = "GET", body } = {}) {
    const headers = {};
    if (body) headers["Content-Type"] = "application/json";
    if (method !== "GET") headers["X-XSRF-TOKEN"] = csrfToken();

    const response = await fetch(BASE + path, {
        method,
        headers,
        credentials: "same-origin",
        body: body && JSON.stringify(body)
    });
    const text = await response.text();

    let data = text;
    try {
        data = JSON.parse(text);
    } catch {
        // Some endpoints answer with plain text.
    }

    // the session ran out or was ended: go back to the login page
    if (response.status === 401 && path !== "/auth/login") {
        sessionStorage.removeItem("adminUser");
        window.location.assign("/login");
    }

    if (!response.ok) {
        throw new Error(data?.error && response.status < 500 ? data.error : "The request failed.");
    }
    return data;
}
