package com.studygroup.backend.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.studygroup.backend.entity.StudyGroup;
import com.studygroup.backend.service.RecommendationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    /**
     * Get personalized group recommendations for user
     */
    @GetMapping("/groups")
    public List<StudyGroup> getRecommendedGroups(Principal principal, 
                                                  @RequestParam(defaultValue = "6") int limit) {
        return recommendationService.getRecommendedGroups(principal.getName(), limit);
    }

    /**
     * Get trending groups
     */
    @GetMapping("/trending")
    public List<StudyGroup> getTrendingGroups(@RequestParam(defaultValue = "6") int limit) {
        return recommendationService.getTrendingGroups(limit);
    }
}
