package com.studygroup.backend.controller;

import com.studygroup.backend.dto.GroupFileDTO;
import com.studygroup.backend.service.GroupFileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/groups/{groupId}/files")
@RequiredArgsConstructor
public class GroupFileController {

    private final GroupFileService groupFileService;

    /**
     * Upload file to group
     */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(
            @PathVariable Long groupId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "description", required = false) String description,
            Principal principal) {
        try {
            GroupFileDTO uploadedFile = groupFileService.uploadFileToGroup(groupId, file, description, principal.getName());
            return ResponseEntity.ok(uploadedFile);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "File upload failed: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Get all files in group
     */
    @GetMapping
    public ResponseEntity<List<GroupFileDTO>> getGroupFiles(@PathVariable Long groupId) {
        List<GroupFileDTO> files = groupFileService.getGroupFiles(groupId);
        return ResponseEntity.ok(files);
    }

    /**
     * Get file details
     */
    @GetMapping("/{fileId}")
    public ResponseEntity<GroupFileDTO> getFileDetails(@PathVariable Long groupId, @PathVariable Long fileId) {
        GroupFileDTO file = groupFileService.getFileDetails(fileId, groupId);
        return ResponseEntity.ok(file);
    }

    /**
     * Download file
     */
    @GetMapping("/{fileId}/download")
    public ResponseEntity<byte[]> downloadFile(@PathVariable Long groupId, @PathVariable Long fileId) {
        try {
            GroupFileDTO fileDetails = groupFileService.getFileDetails(fileId, groupId);
            byte[] fileBytes = groupFileService.downloadFile(fileId, groupId);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileDetails.getOriginalFilename() + "\"")
                    .header(HttpHeaders.CONTENT_TYPE, fileDetails.getFileType())
                    .body(fileBytes);
        } catch (IOException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Delete file from group
     */
    @DeleteMapping("/{fileId}")
    public ResponseEntity<?> deleteFile(@PathVariable Long groupId, @PathVariable Long fileId, Principal principal) {
        try {
            groupFileService.deleteFile(fileId, groupId, principal.getName());
            return ResponseEntity.ok(Map.of("message", "File deleted successfully"));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Failed to delete file: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Get file statistics for group
     */
    @GetMapping("/stats")
    public ResponseEntity<?> getGroupFileStats(@PathVariable Long groupId) {
        return ResponseEntity.ok(groupFileService.getGroupFileStats(groupId));
    }
}
