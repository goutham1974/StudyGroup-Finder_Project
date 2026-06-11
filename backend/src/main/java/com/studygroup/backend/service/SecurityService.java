package com.studygroup.backend.service;

import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

@Slf4j
@Service
public class SecurityService {

    private final Map<String, RequestCount> rateLimitMap = new ConcurrentHashMap<>();
    private final int MAX_REQUESTS_PER_MINUTE = 60;
    private final int MAX_REQUESTS_PER_HOUR = 1000;

    /**
     * Check if request should be rate limited
     */
    public boolean isRateLimited(String identifier) {
        RequestCount count = rateLimitMap.computeIfAbsent(identifier, k -> new RequestCount());
        
        long now = System.currentTimeMillis();
        long oneMinuteAgo = now - 60000;
        long oneHourAgo = now - 3600000;

        // Clean old entries
        count.minutoRequests.entrySet().removeIf(e -> e.getKey() < oneMinuteAgo);
        count.hourRequests.entrySet().removeIf(e -> e.getKey() < oneHourAgo);

        // Check minute limit
        int minuteCount = (int) count.minutoRequests.values().stream().mapToInt(Integer::intValue).sum();
        if (minuteCount >= MAX_REQUESTS_PER_MINUTE) {
            log.warn("Rate limit exceeded for {}: {} requests/minute", identifier, minuteCount);
            return true;
        }

        // Check hour limit
        int hourCount = (int) count.hourRequests.values().stream().mapToInt(Integer::intValue).sum();
        if (hourCount >= MAX_REQUESTS_PER_HOUR) {
            log.warn("Rate limit exceeded for {}: {} requests/hour", identifier, hourCount);
            return true;
        }

        // Increment counts
        count.minutoRequests.merge(now, 1, Integer::sum);
        count.hourRequests.merge(now, 1, Integer::sum);

        return false;
    }

    /**
     * Validate and sanitize user input (XSS prevention)
     */
    public String sanitizeInput(String input) {
        if (input == null) return null;

        return input
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#x27;");
    }

    /**
     * Validate email format
     */
    public boolean isValidEmail(String email) {
        String emailRegex = "^[A-Za-z0-9+_.-]+@(.+)$";
        return Pattern.compile(emailRegex).matcher(email).matches();
    }

    /**
     * Validate password strength
     */
    public boolean isStrongPassword(String password) {
        if (password == null || password.length() < 8) return false;

        boolean hasUpperCase = Pattern.compile("[A-Z]").matcher(password).find();
        boolean hasLowerCase = Pattern.compile("[a-z]").matcher(password).find();
        boolean hasDigit = Pattern.compile("[0-9]").matcher(password).find();
        boolean hasSpecialChar = Pattern.compile("[!@#$%^&*()_+\\-=\\[\\]{};':\",./<>?]").matcher(password).find();

        return hasUpperCase && hasLowerCase && hasDigit && hasSpecialChar;
    }

    /**
     * Validate group/user name
     */
    public boolean isValidName(String name) {
        if (name == null || name.length() < 2 || name.length() > 100) return false;
        return Pattern.compile("^[a-zA-Z0-9\\s\\-._&']+$").matcher(name).matches();
    }

    /**
     * Inner class for tracking request counts
     */
    private static class RequestCount {
        Map<Long, Integer> minutoRequests = new ConcurrentHashMap<>();
        Map<Long, Integer> hourRequests = new ConcurrentHashMap<>();
    }
}
