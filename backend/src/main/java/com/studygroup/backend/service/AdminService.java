package com.studygroup.backend.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.studygroup.backend.entity.StudyGroup;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.repository.StudyGroupRepository;
import com.studygroup.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final StudyGroupRepository groupRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Get all users (admin only)
     */
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    /**
     * Get user details
     */
    public User getUserDetails(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    /**
     * Promote user to admin
     */
    public User promoteUserToAdmin(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole("ROLE_ADMIN");
        return userRepository.save(user);
    }

    /**
     * Demote admin to regular user
     */
    public User demoteAdminToUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole("ROLE_USER");
        return userRepository.save(user);
    }

    /**
     * Ban/disable user account
     */
    public User banUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole("ROLE_BANNED");
        return userRepository.save(user);
    }

    /**
     * Unban user
     */
    public User unbanUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole("ROLE_USER");
        return userRepository.save(user);
    }

    /**
     * Delete group (admin moderation)
     */
    public void deleteGroup(Long groupId) {
        StudyGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        groupRepository.delete(group);
    }

    /**
     * Get all groups (admin dashboard)
     */
    public List<StudyGroup> getAllGroups() {
        return groupRepository.findAll();
    }

    /**
     * Get system statistics
     */
    public Object getSystemStatistics() {
        return new Object(){
            public int getTotalUsers() { return (int) userRepository.count(); }
            public int getTotalGroups() { return (int) groupRepository.count(); }
            public int getTotalAdmins() { 
                return (int) userRepository.findAll().stream()
                    .filter(u -> "ROLE_ADMIN".equals(u.getRole()))
                    .count(); 
            }
            public int getTotalBannedUsers() {
                return (int) userRepository.findAll().stream()
                    .filter(u -> "ROLE_BANNED".equals(u.getRole()))
                    .count();
            }
        };
    }

    /**
     * Reset user password (admin action)
     */
    public void resetUserPassword(Long userId, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}
