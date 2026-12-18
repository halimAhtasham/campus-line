package com.university.bus.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

// Caching and search-engine rules for each kind of response.
public class ResponseHeadersFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {

        String path = request.getRequestURI();

        if (path.startsWith("/api/schedules") && "GET".equals(request.getMethod())) {
            // the public timetable: browsers may reuse it for 20 seconds
            response.setHeader("Cache-Control", "public, max-age=20");
        } else if (path.startsWith("/api/")) {
            // admin data and logins are never stored
            response.setHeader("Cache-Control", "no-store");
        } else if (path.startsWith("/assets/")) {
            // built files have the version in their name
            response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else {
            response.setHeader("Cache-Control", "no-cache");
        }

        if (path.equals("/login") || path.startsWith("/admin") || path.startsWith("/api/")) {
            response.setHeader("X-Robots-Tag", "noindex, nofollow");
        }

        chain.doFilter(request, response);
    }
}
