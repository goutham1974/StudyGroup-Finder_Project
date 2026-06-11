package com.studygroup.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class EmailService {

    @Value("${email.enabled:false}")
    private boolean emailEnabled;

    @Value("${email.from:noreply@studygroup.com}")
    private String fromEmail;

    /**
     * Send welcome email to new user
     */
    public void sendWelcomeEmail(String userEmail, String userName) {
        if (!emailEnabled) {
            log.debug("Email service disabled. Skipping welcome email to {}", userEmail);
            return;
        }

        String subject = "Welcome to Study Group Finder!";
        String body = buildWelcomeEmailBody(userName);
        sendEmail(userEmail, subject, body);
    }

    /**
     * Send group invitation email
     */
    public void sendGroupInvitationEmail(String userEmail, String groupName, String inviterName) {
        if (!emailEnabled) {
            log.debug("Email service disabled. Skipping invitation email to {}", userEmail);
            return;
        }

        String subject = "You've been invited to join " + groupName;
        String body = buildInvitationEmailBody(groupName, inviterName);
        sendEmail(userEmail, subject, body);
    }

    /**
     * Send session reminder email
     */
    public void sendSessionReminderEmail(String userEmail, String sessionTitle, String groupName, String sessionDate) {
        if (!emailEnabled) {
            log.debug("Email service disabled. Skipping reminder email to {}", userEmail);
            return;
        }

        String subject = "Upcoming Study Session: " + sessionTitle;
        String body = buildSessionReminderBody(sessionTitle, groupName, sessionDate);
        sendEmail(userEmail, subject, body);
    }

    /**
     * Send activity digest email (daily/weekly)
     */
    public void sendActivityDigestEmail(String userEmail, Object digestData) {
        if (!emailEnabled) {
            log.debug("Email service disabled. Skipping digest email to {}", userEmail);
            return;
        }

        String subject = "Study Group Activity Digest";
        String body = buildActivityDigestBody(digestData);
        sendEmail(userEmail, subject, body);
    }

    /**
     * Send password reset email
     */
    public void sendPasswordResetEmail(String userEmail, String resetToken) {
        if (!emailEnabled) {
            log.debug("Email service disabled. Skipping password reset email to {}", userEmail);
            return;
        }

        String subject = "Password Reset Request";
        String body = buildPasswordResetBody(resetToken);
        sendEmail(userEmail, subject, body);
    }

    /**
     * Generic email sending method
     * Replace with actual email service integration (SendGrid, AWS SES, etc.)
     */
    private void sendEmail(String toEmail, String subject, String body) {
        try {
            log.info("Email sent to: {}, Subject: {}", toEmail, subject);
            
            // TODO: Integrate with email service provider
            // Example implementations:
            // 1. SendGrid: SendGrid sg = new SendGrid(apiKey); ...
            // 2. AWS SES: AmazonSimpleEmailService client = ...
            // 3. Spring Mail: SimpleMailMessage message = new SimpleMailMessage(); ...
            
            // For now, just log the email
            log.debug("Email body:\n{}", body);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", toEmail, e.getMessage(), e);
        }
    }

    private String buildWelcomeEmailBody(String userName) {
        return String.format(
            "Hello %s,\n\n" +
            "Welcome to Study Group Finder! We're excited to have you on board.\n" +
            "You can now browse study groups, join discussions, and collaborate with peers.\n\n" +
            "Get started by:\n" +
            "1. Completing your profile\n" +
            "2. Enrolling in your courses\n" +
            "3. Joining or creating study groups\n\n" +
            "Happy studying!\n\n" +
            "Best regards,\n" +
            "Study Group Finder Team",
            userName
        );
    }

    private String buildInvitationEmailBody(String groupName, String inviterName) {
        return String.format(
            "You've been invited to join the study group '%s' by %s.\n\n" +
            "Click the link below to accept the invitation and start collaborating:\n" +
            "[Accept Invitation Link]\n\n" +
            "Best regards,\n" +
            "Study Group Finder Team",
            groupName, inviterName
        );
    }

    private String buildSessionReminderBody(String sessionTitle, String groupName, String sessionDate) {
        return String.format(
            "Reminder: You have an upcoming study session!\n\n" +
            "Session: %s\n" +
            "Group: %s\n" +
            "Date/Time: %s\n\n" +
            "Click below to join the session:\n" +
            "[Join Session Link]\n\n" +
            "Best regards,\n" +
            "Study Group Finder Team",
            sessionTitle, groupName, sessionDate
        );
    }

    private String buildActivityDigestBody(Object digestData) {
        return "Here's your activity digest for the past 7 days:\n\n" +
            "[Activity Summary]\n\n" +
            "Keep collaborating with your study groups!\n\n" +
            "Best regards,\n" +
            "Study Group Finder Team";
    }

    private String buildPasswordResetBody(String resetToken) {
        return String.format(
            "You requested a password reset.\n\n" +
            "Use this token to reset your password:\n" +
            "%s\n\n" +
            "This token expires in 1 hour.\n\n" +
            "If you didn't request this, ignore this email.\n\n" +
            "Best regards,\n" +
            "Study Group Finder Team",
            resetToken
        );
    }
}
