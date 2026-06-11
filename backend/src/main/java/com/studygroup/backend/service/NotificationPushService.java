package com.studygroup.backend.service;

import java.time.LocalDateTime;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.studygroup.backend.entity.Notification;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.repository.NotificationRepository;
import com.studygroup.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NotificationPushService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Send real-time notification via WebSocket and save to database
     */
    public void sendAndSaveNotification(Long userId, String type, String message) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Create and save notification
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setType(Notification.NotificationType.valueOf(type));
        notification.setMessage(message);
        notification.setStatus(Notification.NotificationStatus.UNREAD);
        notification.setCreatedAt(LocalDateTime.now());

        Notification savedNotification = notificationRepository.save(notification);

        // Send real-time notification via WebSocket
        sendNotificationToUser(user.getEmail(), savedNotification);
    }

    /**
     * Send notification to specific user via WebSocket
     */
    public void sendNotificationToUser(String userEmail, Object notification) {
        // Send to user-specific topic: /user/{email}/notifications
        messagingTemplate.convertAndSendToUser(
                userEmail,
                "/notifications",
                notification
        );
    }

    /**
     * Send notification to group members
     */
    public void sendGroupNotification(Long groupId, String type, String message) {
        messagingTemplate.convertAndSend(
                "/topic/group/" + groupId + "/notifications",
                new Object(){
                    public String getType() { return type; }
                    public String getMessage() { return message; }
                }
        );
    }

    /**
     * Broadcast to all users (admin announcements)
     */
    public void broadcastNotification(String type, String message) {
        messagingTemplate.convertAndSend(
                "/topic/notifications/broadcast",
                new Object(){
                    public String getType() { return type; }
                    public String getMessage() { return message; }
                }
        );
    }
}
