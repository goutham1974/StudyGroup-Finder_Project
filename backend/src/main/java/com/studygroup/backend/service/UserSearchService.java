package com.studygroup.backend.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.studygroup.backend.dto.UserSearchDTO;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserSearchService {

    private final UserRepository userRepository;

    /**
     * Search users by name, email, or university
     */
    public List<UserSearchDTO> searchUsers(String query, String currentUserEmail) {
        List<User> allUsers = userRepository.findAll();

        return allUsers.stream()
                .filter(user -> !user.getEmail().equals(currentUserEmail)) // Exclude current user
                .filter(user -> matchesQuery(user, query.toLowerCase()))
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get users by university
     */
    public List<UserSearchDTO> getUsersByUniversity(String universityName, String currentUserEmail) {
        return userRepository.findAll().stream()
                .filter(user -> !user.getEmail().equals(currentUserEmail))
                .filter(user -> user.getUniversityName() != null && 
                        user.getUniversityName().toLowerCase().contains(universityName.toLowerCase()))
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get users by course
     */
    public List<UserSearchDTO> getUsersByCourse(Long courseId, String currentUserEmail) {
        return userRepository.findAll().stream()
                .filter(user -> !user.getEmail().equals(currentUserEmail))
                .filter(user -> user.getEnrolledCourses().stream()
                        .anyMatch(course -> course.getId().equals(courseId)))
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get users with similar interests (same courses)
     */
    public List<UserSearchDTO> getSimilarUsers(String userEmail, int limit) {
        User currentUser = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return userRepository.findAll().stream()
                .filter(user -> !user.getEmail().equals(userEmail))
                .filter(user -> hasSimilarInterests(currentUser, user))
                .limit(limit)
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private boolean matchesQuery(User user, String query) {
        return (user.getName() != null && user.getName().toLowerCase().contains(query)) ||
                (user.getEmail() != null && user.getEmail().toLowerCase().contains(query)) ||
                (user.getUniversityName() != null && user.getUniversityName().toLowerCase().contains(query)) ||
                (user.getBio() != null && user.getBio().toLowerCase().contains(query));
    }

    private boolean hasSimilarInterests(User user1, User user2) {
        long commonCourses = user1.getEnrolledCourses().stream()
                .filter(course -> user2.getEnrolledCourses().contains(course))
                .count();
        return commonCourses > 0;
    }

    private UserSearchDTO convertToDTO(User user) {
        return UserSearchDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .bio(user.getBio())
                .universityName(user.getUniversityName())
                .profileImageUrl(user.getProfileImageUrl())
                .enrolledCoursesCount(user.getEnrolledCourses().size())
                .build();
    }
}
