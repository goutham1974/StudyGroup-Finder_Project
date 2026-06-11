package com.studygroup.backend.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studygroup.backend.service.ChatService;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(ChatService chatService, SimpMessagingTemplate messagingTemplate) {
        this.chatService = chatService;
        this.messagingTemplate = messagingTemplate;
    }

    /** REST: fetch chat history */
    @GetMapping("/{groupId}/messages")
    public ResponseEntity<?> getMessages(@PathVariable Long groupId) {
        try {
            List<Map<String, Object>> messages = chatService.getMessages(groupId);
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /** REST: send a message (reliable fallback — also broadcasts via WS) */
    @PostMapping("/{groupId}/messages")
    public ResponseEntity<?> sendMessageRest(@PathVariable Long groupId,
                                             @RequestBody Map<String, String> payload,
                                             Principal principal) {
        try {
            String content = payload.get("content");
            Map<String, Object> saved = chatService.saveMessage(groupId, principal.getName(), content);
            // Broadcast to all WS subscribers so others see it live
            messagingTemplate.convertAndSend("/topic/chat/" + groupId, saved);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * WebSocket: send a message to a group.
     * Client sends to /app/chat/{groupId}
     * All subscribers of /topic/chat/{groupId} receive it.
     */
    @MessageMapping("/chat/{groupId}")
    public void sendMessage(@DestinationVariable Long groupId,
                            @Payload Map<String, String> payload,
                            Principal principal) {
        try {
            String content = payload.get("content");
            Map<String, Object> saved = chatService.saveMessage(groupId, principal.getName(), content);
            messagingTemplate.convertAndSend("/topic/chat/" + groupId, saved);
        } catch (Exception e) {
            // swallow silently or send error
        }
    }
}
