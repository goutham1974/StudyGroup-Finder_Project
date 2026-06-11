package com.studygroup.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.studygroup.backend.entity.StudyGroup;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.service.AdminService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    /**
     * Get all users (admin only)
     */
    @GetMapping("/users")
    public List<User> getAllUsers() {
        return adminService.getAllUsers();
    }

    /**
     * Get user details
     */
    @GetMapping("/users/{userId}")
    public User getUserDetails(@PathVariable Long userId) {
        return adminService.getUserDetails(userId);
    }

    /**
     * Promote user to admin
     */
    @PostMapping("/users/{userId}/promote")
    public User promoteUserToAdmin(@PathVariable Long userId) {
        return adminService.promoteUserToAdmin(userId);
    }

    /**
     * Demote admin to regular user
     */
    @PostMapping("/users/{userId}/demote")
    public User demoteAdminToUser(@PathVariable Long userId) {
        return adminService.demoteAdminToUser(userId);
    }

    /**
     * Ban user
     */
    @PostMapping("/users/{userId}/ban")
    public User banUser(@PathVariable Long userId) {
        return adminService.banUser(userId);
    }

    /**
     * Unban user
     */
    @PostMapping("/users/{userId}/unban")
    public User unbanUser(@PathVariable Long userId) {
        return adminService.unbanUser(userId);
    }

    /**
     * Reset user password
     */
    @PostMapping("/users/{userId}/reset-password")
    public void resetUserPassword(@PathVariable Long userId, @RequestParam String newPassword) {
        adminService.resetUserPassword(userId, newPassword);
    }

    /**
     * Get all groups
     */
    @GetMapping("/groups")
    public List<StudyGroup> getAllGroups() {
        return adminService.getAllGroups();
    }

    /**
     * Delete group
     */
    @DeleteMapping("/groups/{groupId}")
    public void deleteGroup(@PathVariable Long groupId) {
        adminService.deleteGroup(groupId);
    }

    /**
     * Get system statistics
     */
    @GetMapping("/statistics")
    public Object getSystemStatistics() {
        return adminService.getSystemStatistics();
    }
}
