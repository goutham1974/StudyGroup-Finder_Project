package com.studygroup.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studygroup.backend.dto.UserRegistrationRequest;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.model.LoginRequest;
import com.studygroup.backend.model.LoginResponse;
import com.studygroup.backend.repository.UserRepository;
import com.studygroup.backend.service.JwtService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody UserRegistrationRequest request) {
        try {
            // Check if email already exists
            if (userRepository.findByEmail(request.getEmail()).isPresent()) {
                return ResponseEntity.badRequest().body("{\"error\":\"Email already exists\"}");
            }

            // Create new user
            User user = new User();
            user.setName(request.getName());
            user.setEmail(request.getEmail());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setRole("ROLE_USER");
            
            // Set optional academic details
            if (request.getUniversityName() != null) {
                user.setUniversityName(request.getUniversityName());
            }
            if (request.getUniversityPassingYear() != null) {
                user.setUniversityPassingYear(request.getUniversityPassingYear());
            }
            if (request.getSecondarySchool() != null) {
                user.setSecondarySchool(request.getSecondarySchool());
            }
            if (request.getSecondarySchoolPassingYear() != null) {
                user.setSecondarySchoolPassingYear(request.getSecondarySchoolPassingYear());
            }
            if (request.getHigherSecondarySchool() != null) {
                user.setHigherSecondarySchool(request.getHigherSecondarySchool());
            }
            if (request.getHigherSecondaryPassingYear() != null) {
                user.setHigherSecondaryPassingYear(request.getHigherSecondaryPassingYear());
            }
            if (request.getBio() != null) {
                user.setBio(request.getBio());
            }

            
            userRepository.save(user);

            return ResponseEntity.ok().body("{\"message\":\"User registered successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("{\"error\":\"Registration failed: " + e.getMessage() + "\"}");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));

            if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                return ResponseEntity.status(401).body("{\"error\":\"Invalid email or password\"}");
            }

            String token = jwtService.generateToken(user.getEmail());
            return ResponseEntity.ok(new LoginResponse(token));
        } catch (Exception e) {
            return ResponseEntity.status(401).body("{\"error\":\"Invalid email or password\"}");
        }
    }
}
