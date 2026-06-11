package com.studygroup.backend.controller;

import java.time.LocalDateTime;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import com.studygroup.backend.service.NotificationPushService;

import lombok.RequiredArgsConstructor;

@Controller
@RequiredArgsConstructor
public class NotificationWebSocketController {

    private final NotificationPushService notificationPushService;

    /**
     * WebSocket endpoint for user notifications
     * Client connects to: /user/{email}/notifications
     */
    @MessageMapping("/notifications/{userEmail}")
    @SendTo("/user/{userEmail}/notifications")
    public Object handleUserNotification(@DestinationVariable String userEmail, Object message) {
        return new Object(){
            public String getMessage() { return message.toString(); }
            public LocalDateTime getTimestamp() { return LocalDateTime.now(); }
        };
    }

    /**
     * WebSocket endpoint for group notifications
     * Clients connect to: /topic/group/{groupId}/notifications
     */
    @MessageMapping("/group/{groupId}/notifications")
    @SendTo("/topic/group/{groupId}/notifications")
    public Object handleGroupNotification(@DestinationVariable Long groupId, Object message) {
        return new Object(){
            public String getMessage() { return message.toString(); }
            public Long getGroupId() { return groupId; }
            public LocalDateTime getTimestamp() { return LocalDateTime.now(); }
        };
    }

    /**
     * WebSocket endpoint for broadcast notifications
     */
    @MessageMapping("/notifications/broadcast")
    @SendTo("/topic/notifications/broadcast")
    public Object handleBroadcastNotification(Object message) {
        return new Object(){
            public String getMessage() { return message.toString(); }
            public LocalDateTime getTimestamp() { return LocalDateTime.now(); }
        };
    }
}
