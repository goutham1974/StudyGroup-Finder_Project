package com.studygroup.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSearchDTO {
    private Long id;
    private String name;
    private String email;
    private String bio;
    private String universityName;
    private String profileImageUrl;
    private Integer enrolledCoursesCount;
}
