package com.studygroup.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.studygroup.backend.dto.GroupFileDTO;
import com.studygroup.backend.entity.GroupFile;
import com.studygroup.backend.entity.StudyGroup;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.repository.GroupFileRepository;
import com.studygroup.backend.repository.StudyGroupRepository;
import com.studygroup.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GroupFileService {

    private final GroupFileRepository groupFileRepository;
    private final StudyGroupRepository studyGroupRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    @Value("${file.upload-dir:uploads/groups}")
    private String uploadDir;

    /**
     * Upload file to group
     */
    public GroupFileDTO uploadFileToGroup(Long groupId, MultipartFile file, String description, String userEmail) throws IOException {
        // Validate group
        StudyGroup group = studyGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Validate user
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if user is group member
        if (!group.getMembers().contains(user) && !group.getCreator().equals(user)) {
            throw new RuntimeException("User is not a member of this group");
        }

        // Validate file
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be empty");
        }

        // File size limit (50MB for documents)
        long maxSize = 50 * 1024 * 1024;
        if (file.getSize() > maxSize) {
            throw new IllegalArgumentException("File size exceeds maximum limit of 50MB");
        }

        // Validate file type (restrict certain types)
        String contentType = file.getContentType();
        List<String> allowedTypes = List.of(
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "text/plain",
            "text/csv",
            "image/jpeg",
            "image/png",
            "image/gif",
            "application/zip",
            "application/x-rar-compressed"
        );

        if (!allowedTypes.contains(contentType)) {
            throw new IllegalArgumentException("File type not allowed. Allowed types: PDF, Word, Excel, PowerPoint, Images, Text, Archives");
        }

        // Create upload directory for group if not exists
        Path groupUploadPath = Paths.get(uploadDir, "group_" + groupId);
        if (!Files.exists(groupUploadPath)) {
            Files.createDirectories(groupUploadPath);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null ? originalFilename.substring(originalFilename.lastIndexOf(".")) : "";
        String filename = UUID.randomUUID().toString() + fileExtension;

        // Save file
        Path filePath = groupUploadPath.resolve(filename);
        Files.write(filePath, file.getBytes());

        // Create GroupFile record
        GroupFile groupFile = new GroupFile();
        groupFile.setGroup(group);
        groupFile.setUploadedBy(user);
        groupFile.setFilename(filename);
        groupFile.setOriginalFilename(originalFilename);
        groupFile.setFileType(contentType);
        groupFile.setFileSize(file.getSize());
        groupFile.setDescription(description);

        GroupFile savedFile = groupFileRepository.save(groupFile);
        return convertToDTO(savedFile);
    }

    /**
     * Get all files in group
     */
    public List<GroupFileDTO> getGroupFiles(Long groupId) {
        StudyGroup group = studyGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        return groupFileRepository.findByGroupIdOrderByUploadedAtDesc(groupId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get file details
     */
    public GroupFileDTO getFileDetails(Long fileId, Long groupId) {
        GroupFile file = groupFileRepository.findByIdAndGroupId(fileId, groupId)
                .orElseThrow(() -> new RuntimeException("File not found in this group"));
        return convertToDTO(file);
    }

    /**
     * Download file
     */
    public byte[] downloadFile(Long fileId, Long groupId) throws IOException {
        GroupFile file = groupFileRepository.findByIdAndGroupId(fileId, groupId)
                .orElseThrow(() -> new RuntimeException("File not found in this group"));

        // Increment download count
        file.setDownloadCount(file.getDownloadCount() + 1);
        groupFileRepository.save(file);

        // Get file bytes
        Path filePath = Paths.get(uploadDir, "group_" + groupId, file.getFilename());
        if (!Files.exists(filePath)) {
            throw new IOException("File not found on disk: " + file.getOriginalFilename());
        }

        return Files.readAllBytes(filePath);
    }

    /**
     * Delete file from group
     */
    public void deleteFile(Long fileId, Long groupId, String userEmail) throws IOException {
        GroupFile file = groupFileRepository.findByIdAndGroupId(fileId, groupId)
                .orElseThrow(() -> new RuntimeException("File not found in this group"));

        // Check if user is file uploader or group creator
        StudyGroup group = groupFileRepository.findById(fileId)
                .orElseThrow().getGroup();
        
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!file.getUploadedBy().equals(user) && !group.getCreator().equals(user)) {
            throw new RuntimeException("You don't have permission to delete this file");
        }

        // Delete file from disk
        Path filePath = Paths.get(uploadDir, "group_" + groupId, file.getFilename());
        if (Files.exists(filePath)) {
            Files.delete(filePath);
        }

        // Delete database record
        groupFileRepository.delete(file);
    }

    /**
     * Get files uploaded by user in group
     */
    public List<GroupFileDTO> getUserFilesInGroup(Long groupId, Long userId) {
        return groupFileRepository.findByGroupIdAndUploadedByIdOrderByUploadedAtDesc(groupId, userId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get group file statistics
     */
    public Object getGroupFileStats(Long groupId) {
        List<GroupFile> files = groupFileRepository.findByGroupIdOrderByUploadedAtDesc(groupId);

        long totalSize = files.stream().mapToLong(GroupFile::getFileSize).sum();
        long totalDownloads = files.stream().mapToLong(GroupFile::getDownloadCount).sum();

        return new Object(){
            public int getTotalFiles() { return files.size(); }
            public long getTotalSize() { return totalSize; }
            public long getTotalDownloads() { return totalDownloads; }
            public int getFileCount() { return files.size(); }
        };
    }

    private GroupFileDTO convertToDTO(GroupFile file) {
        return GroupFileDTO.builder()
                .id(file.getId())
                .filename(file.getFilename())
                .originalFilename(file.getOriginalFilename())
                .fileType(file.getFileType())
                .fileSize(file.getFileSize())
                .description(file.getDescription())
                .uploadedBy(file.getUploadedBy().getName())
                .uploadedAt(file.getUploadedAt())
                .downloadCount(file.getDownloadCount())
                .build();
    }
}
