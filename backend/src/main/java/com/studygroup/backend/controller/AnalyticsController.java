package com.studygroup.backend.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studygroup.backend.dto.GroupAnalyticsDTO;
import com.studygroup.backend.service.AnalyticsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    /**
     * Get group analytics
     */
    @GetMapping("/groups/{groupId}")
    public GroupAnalyticsDTO getGroupAnalytics(@PathVariable Long groupId) {
        return analyticsService.getGroupAnalytics(groupId);
    }

    /**
     * Get group activity timeline (messages per day for last 30 days)
     */
    @GetMapping("/groups/{groupId}/timeline")
    public Map<String, Integer> getActivityTimeline(@PathVariable Long groupId) {
        return analyticsService.getActivityTimeline(groupId);
    }
}
