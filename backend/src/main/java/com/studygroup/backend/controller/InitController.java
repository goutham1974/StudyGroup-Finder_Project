package com.studygroup.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studygroup.backend.entity.User;
import com.studygroup.backend.repository.UserRepository;

@RestController
@RequestMapping("/init")
public class InitController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping("/admin")
    @PostMapping("/admin")
    public ResponseEntity<?> initializeAdmin() {
        try {
            String email = "admin@studygroup.com";
            String password = "Admin@123";
            
            // Check if admin user already exists
            if (userRepository.findByEmail(email).isPresent()) {
                return ResponseEntity.ok("{\"message\":\"Admin user already exists\",\"email\":\"" + email + "\",\"password\":\"" + password + "\"}");
            }

            // Create admin user
            User admin = new User();
            admin.setName("Admin");
            admin.setEmail(email);
            admin.setPassword(passwordEncoder.encode(password));
            admin.setRole("ROLE_ADMIN");
            admin.setBio("System Administrator");

            User savedAdmin = userRepository.save(admin);

            return ResponseEntity.ok("{\"success\":true,\"message\":\"Admin user created successfully!\",\"email\":\"" + email + "\",\"password\":\"" + password + "\",\"userId\":" + savedAdmin.getId() + "}");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("{\"success\":false,\"error\":\"Failed to create admin user: " + e.getMessage() + "\"}");
        }
    }

    @GetMapping("/verify")
    public ResponseEntity<?> verifyAdmin() {
        try {
            String email = "admin@studygroup.com";
            
            var adminUser = userRepository.findByEmail(email);
            
            if (adminUser.isPresent()) {
                User user = adminUser.get();
                return ResponseEntity.ok("{\"exists\":true,\"email\":\"" + user.getEmail() + "\",\"name\":\"" + user.getName() + "\",\"role\":\"" + user.getRole() + "\",\"id\":" + user.getId() + "}");
            } else {
                return ResponseEntity.ok("{\"exists\":false,\"message\":\"Admin user not found. Run /init/admin first.\"}");
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body("{\"error\":\"Verification failed: " + e.getMessage() + "\"}");
        }
    }
}
