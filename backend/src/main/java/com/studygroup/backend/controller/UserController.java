package com.studygroup.backend.controller;

import java.io.IOException;
import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.studygroup.backend.dto.UserSearchDTO;
import com.studygroup.backend.entity.Course;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.repository.CourseRepository;
import com.studygroup.backend.service.FileStorageService;
import com.studygroup.backend.service.UserSearchService;
import com.studygroup.backend.service.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final CourseRepository courseRepository;
    private final FileStorageService fileStorageService;
    private final UserSearchService userSearchService;

    // Get Profile by Email
    @GetMapping("/profile")
    public User getProfile(@RequestParam String email) {
        return userService.getUserByEmail(email);
    }

    // Get current logged-in user's basic info (id + email + name)
    @GetMapping("/me")
    public Map<String, Object> getMe(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("email", user.getEmail());
        map.put("name", user.getName());
        map.put("profileImageUrl", user.getProfileImageUrl());
        return map;
    }

    // Get Profile by ID
    @GetMapping("/profile/{id}")
    public User getProfileById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    // Update Profile
    @PutMapping("/profile/{id}")
    public User updateProfile(@PathVariable Long id, @RequestBody User user) {
        return userService.updateProfile(id, user);
    }

    // Upload Profile Image
    @PostMapping("/{id}/upload-avatar")
    public ResponseEntity<?> uploadProfileImage(@PathVariable Long id, 
                                                @RequestParam("file") MultipartFile file) throws IOException {
        String filename = fileStorageService.uploadFile(file);
        User user = userService.getUserById(id);
        
        // Delete old profile image if exists
        if (user.getProfileImageUrl() != null) {
            try {
                fileStorageService.deleteFile(user.getProfileImageUrl());
            } catch (IOException e) {
                // Log error but continue
            }
        }
        
        user.setProfileImageUrl(filename);
        userService.updateProfile(id, user);
        
        return ResponseEntity.ok(new Object(){
            public String getFilename() { return filename; }
            public String getUrl() { return "/uploads/" + filename; }
        });
    }

    // Get All Courses
    @GetMapping("/courses")
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    // Enroll Course
    @PostMapping("/enroll")
    public User enrollCourse(@RequestParam Long userId,
                             @RequestParam Long courseId) {
        return userService.enrollCourse(userId, courseId);
    }

    // Remove Course
    @DeleteMapping("/remove")
    public User removeCourse(@RequestParam Long userId,
                             @RequestParam Long courseId) {
        return userService.removeCourse(userId, courseId);
    }

    // Search Users
    @GetMapping("/search")
    public List<UserSearchDTO> searchUsers(@RequestParam String query, Principal principal) {
        return userSearchService.searchUsers(query, principal.getName());
    }

    // Get users by university
    @GetMapping("/university/{universityName}")
    public List<UserSearchDTO> getUsersByUniversity(@PathVariable String universityName, Principal principal) {
        return userSearchService.getUsersByUniversity(universityName, principal.getName());
    }

    // Get users by course
    @GetMapping("/course/{courseId}/users")
    public List<UserSearchDTO> getUsersByCourse(@PathVariable Long courseId, Principal principal) {
        return userSearchService.getUsersByCourse(courseId, principal.getName());
    }

    // Get similar users
    @GetMapping("/similar")
    public List<UserSearchDTO> getSimilarUsers(Principal principal, @RequestParam(defaultValue = "5") int limit) {
        return userSearchService.getSimilarUsers(principal.getName(), limit);
    }
}
