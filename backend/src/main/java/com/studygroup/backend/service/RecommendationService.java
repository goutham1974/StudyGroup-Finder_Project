package com.studygroup.backend.service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.studygroup.backend.entity.StudyGroup;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.repository.StudyGroupRepository;
import com.studygroup.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final StudyGroupRepository groupRepository;
    private final UserRepository userRepository;

    /**
     * Get recommended groups for a user based on:
     * 1. Enrolled courses matching
     * 2. University/school matching
     * 3. Group activity level
     * 4. Group size (not too small, not too large)
     */
    public List<StudyGroup> getRecommendedGroups(String userEmail, int limit) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<StudyGroup> allGroups = groupRepository.findAllByOrderByCreatedAtDesc();

        // Filter out groups user is already member of
        List<StudyGroup> availableGroups = allGroups.stream()
                .filter(group -> !group.getMembers().contains(user))
                .collect(Collectors.toList());

        // Score groups based on multiple factors
        List<ScoredGroup> scoredGroups = availableGroups.stream()
                .map(group -> scoreGroup(group, user))
                .sorted(Comparator.comparingDouble(ScoredGroup::getScore).reversed())
                .limit(limit)
                .collect(Collectors.toList());

        return scoredGroups.stream()
                .map(ScoredGroup::getGroup)
                .collect(Collectors.toList());
    }

    /**
     * Score a group based on user compatibility
     */
    private ScoredGroup scoreGroup(StudyGroup group, User user) {
        double score = 0;

        // 1. Course matching (highest priority: 50 points max)
        if (group.getCourse() != null && user.getEnrolledCourses() != null) {
            long courseMatches = user.getEnrolledCourses().stream()
                    .filter(course -> course.getId().equals(group.getCourse().getId()))
                    .count();
            if (courseMatches > 0) {
                score += 50;
            }
        }

        // 2. Group size scoring (20 points max)
        // Prefer medium-sized groups (5-15 members)
        int memberCount = group.getMembers().size();
        if (memberCount >= 5 && memberCount <= 15) {
            score += 20;
        } else if (memberCount >= 2 && memberCount <= 20) {
            score += 10;
        }

        // 3. University matching (15 points)
        if (user.getUniversityName() != null && group.getCreator() != null) {
            if (user.getUniversityName().equalsIgnoreCase(group.getCreator().getUniversityName())) {
                score += 15;
            }
        }

        // 4. Group activity (recency bonus: 15 points)
        // Groups created in last 7 days get bonus
        if (group.getCreatedAt() != null) {
            long daysSinceCreation = java.time.temporal.ChronoUnit.DAYS
                    .between(group.getCreatedAt(), java.time.LocalDateTime.now());
            if (daysSinceCreation <= 7) {
                score += 15 - (daysSinceCreation * 2); // Linearly decrease bonus
            }
        }

        // 5. Privacy preference (no penalty, just preference)
        // Public groups get slight boost for discoverability
        if ("PUBLIC".equals(group.getPrivacy())) {
            score += 5;
        }

        return new ScoredGroup(group, score);
    }

    /**
     * Get trending groups (most active recently)
     */
    public List<StudyGroup> getTrendingGroups(int limit) {
        return groupRepository.findAllByOrderByCreatedAtDesc().stream()
                .limit(limit)
                .collect(Collectors.toList());
    }

    /**
     * Inner class for scoring groups
     */
    private static class ScoredGroup {
        private final StudyGroup group;
        private final double score;

        ScoredGroup(StudyGroup group, double score) {
            this.group = group;
            this.score = score;
        }

        StudyGroup getGroup() {
            return group;
        }

        double getScore() {
            return score;
        }
    }
}
