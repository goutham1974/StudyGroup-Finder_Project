package com.studygroup.backend.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.studygroup.backend.dto.GroupAnalyticsDTO;
import com.studygroup.backend.entity.ChatMessage;
import com.studygroup.backend.entity.StudyGroup;
import com.studygroup.backend.entity.StudySession;
import com.studygroup.backend.repository.ChatMessageRepository;
import com.studygroup.backend.repository.StudyGroupRepository;
import com.studygroup.backend.repository.StudySessionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final StudyGroupRepository groupRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final StudySessionRepository sessionRepository;

    /**
     * Get analytics for a specific group
     */
    public GroupAnalyticsDTO getGroupAnalytics(Long groupId) {
        StudyGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        List<ChatMessage> messages = chatMessageRepository.findByGroupIdOrderBySentAtAsc(groupId);
        List<StudySession> sessions = sessionRepository.findByGroupIdOrderBySessionDateAsc(groupId);

        int totalMembers = group.getMembers().size();
        int messageCount = messages.size();
        int sessionCount = sessions.size();

        // Calculate activity metrics
        LocalDateTime sevenDaysAgo = LocalDateTime.now().minusDays(7);
        long recentMessages = messages.stream()
                .filter(msg -> msg.getSentAt() != null && msg.getSentAt().isAfter(sevenDaysAgo))
                .count();

        long upcomingSessions = sessions.stream()
                .filter(session -> session.getSessionDate() != null && 
                        session.getSessionDate().isAfter(LocalDateTime.now()))
                .count();

        // Calculate member engagement
        Map<Long, Integer> memberMessageCount = new HashMap<>();
        messages.forEach(msg -> 
            memberMessageCount.merge(msg.getSender().getId(), 1, Integer::sum)
        );

        double averageMessagesPerMember = totalMembers > 0 ? (double) messageCount / totalMembers : 0;

        return GroupAnalyticsDTO.builder()
                .groupId(groupId)
                .groupName(group.getName())
                .totalMembers(totalMembers)
                .totalMessages(messageCount)
                .recentMessages((int) recentMessages)
                .totalSessions(sessionCount)
                .upcomingSessions((int) upcomingSessions)
                .averageMessagesPerMember(Math.round(averageMessagesPerMember * 100.0) / 100.0)
                .engagementLevel(calculateEngagementLevel(messageCount, totalMembers, sessionCount))
                .createdAt(group.getCreatedAt())
                .build();
    }

    /**
     * Get activity timeline for a group (messages per day for last 30 days)
     */
    public Map<String, Integer> getActivityTimeline(Long groupId) {
        List<ChatMessage> messages = chatMessageRepository.findByGroupIdOrderBySentAtAsc(groupId);
        Map<String, Integer> timeline = new HashMap<>();

        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);
        messages.stream()
                .filter(msg -> msg.getSentAt() != null && msg.getSentAt().isAfter(thirtyDaysAgo))
                .forEach(msg -> {
                    String date = msg.getSentAt().toLocalDate().toString();
                    timeline.merge(date, 1, Integer::sum);
                });

        return timeline;
    }

    /**
     * Calculate engagement level based on metrics
     */
    private String calculateEngagementLevel(int messageCount, int memberCount, int sessionCount) {
        if (memberCount == 0) return "NEW";

        double engagementScore = (messageCount / (double) memberCount) + (sessionCount * 5);

        if (engagementScore >= 20) return "HIGHLY_ENGAGED";
        if (engagementScore >= 10) return "ENGAGED";
        if (engagementScore >= 5) return "MODERATELY_ENGAGED";
        return "LOW_ENGAGEMENT";
    }
}
