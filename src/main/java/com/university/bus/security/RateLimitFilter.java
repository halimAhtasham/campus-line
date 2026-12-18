package com.university.bus.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Limits how often one address can use the server.
 * Counts are kept in memory, which is enough for a single small server.
 *
 * The limits are generous on purpose: many students can share one campus Wi-Fi address.
 */
public class RateLimitFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(RateLimitFilter.class);

    // Largest request body accepted by the API, in bytes.
    private static final long MAX_BODY = 20_000;

    // Wrong passwords allowed per address before it is blocked.
    private static final int MAX_LOGIN_FAILURES = 8;
    private static final Duration LOGIN_BLOCK = Duration.ofMinutes(15);

    private static final long WINDOW_MS = 60_000;
    private static final int MAX_TRACKED = 50_000;

    private enum Bucket {
        LOGIN(20),      // login attempts per minute, right or wrong
        CHANGES(60),    // admin edits per minute
        API_READ(300),  // schedule reads per minute (the page is cached for 20 seconds as well)
        PAGES(600);     // pages, scripts and pictures per minute

        final int perMinute;

        Bucket(int perMinute) {
            this.perMinute = perMinute;
        }
    }

    private static final class Window {
        final long start = System.currentTimeMillis();
        final AtomicInteger count = new AtomicInteger();
    }

    private record Failures(int count, Instant since) {
        boolean expired() {
            return since.plus(LOGIN_BLOCK).isBefore(Instant.now());
        }
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Map<String, Failures> failures = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {

        String address = request.getRemoteAddr();
        String path = request.getRequestURI();
        boolean isLogin = path.equals("/api/auth/login");
        boolean isApi = path.startsWith("/api/");

        if (request.getContentLengthLong() > MAX_BODY && isApi) {
            reject(response, 413, "That request is too large.", 0);
            return;
        }

        Bucket bucket = isLogin ? Bucket.LOGIN
                : isApi && !"GET".equals(request.getMethod()) ? Bucket.CHANGES
                : isApi ? Bucket.API_READ
                : Bucket.PAGES;

        if (!allow(address, bucket)) {
            log.warn("Rate limit reached: {} {} from {}", bucket, path, address);
            reject(response, 429, "Too many requests. Please wait a minute and try again.", 60);
            return;
        }

        if (isLogin) {
            Failures current = failures.get(address);
            if (current != null && !current.expired() && current.count() >= MAX_LOGIN_FAILURES) {
                log.warn("Login blocked for {}: too many wrong passwords", address);
                reject(response, 429, "Too many wrong passwords. Try again in 15 minutes.", 900);
                return;
            }
        }

        chain.doFilter(request, response);

        if (isLogin) {
            if (response.getStatus() == HttpServletResponse.SC_UNAUTHORIZED) {
                Failures now = failures.merge(address, new Failures(1, Instant.now()),
                        (old, added) -> old.expired() ? added : new Failures(old.count() + 1, old.since()));
                log.warn("Failed admin login from {} (attempt {})", address, now.count());
            } else {
                failures.remove(address);
            }
        }
    }

    private boolean allow(String address, Bucket bucket) {
        long now = System.currentTimeMillis();

        if (windows.size() > MAX_TRACKED) {
            windows.values().removeIf(w -> now - w.start > WINDOW_MS);
            failures.values().removeIf(Failures::expired);
        }

        Window window = windows.compute(address + "|" + bucket,
                (key, old) -> old == null || now - old.start > WINDOW_MS ? new Window() : old);

        return window.count.incrementAndGet() <= bucket.perMinute;
    }

    private void reject(HttpServletResponse response, int status, String message, int retryAfter) throws IOException {
        response.setStatus(status);
        if (retryAfter > 0) {
            response.setHeader("Retry-After", String.valueOf(retryAfter));
        }
        response.setContentType("application/json");
        response.getWriter().write("{\"error\":\"" + message + "\"}");
    }
}
