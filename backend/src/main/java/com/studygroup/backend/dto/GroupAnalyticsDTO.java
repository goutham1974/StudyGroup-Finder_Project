package com.studygroup.backend.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GroupAnalyticsDTO {
    private Long groupId;
    private String groupName;
    private Integer totalMembers;
    private Integer totalMessages;
    private Integer recentMessages;
    private Integer totalSessions;
    private Integer upcomingSessions;
    private Double averageMessagesPerMember;
    private String engagementLevel;
    private LocalDateTime createdAt;
}
