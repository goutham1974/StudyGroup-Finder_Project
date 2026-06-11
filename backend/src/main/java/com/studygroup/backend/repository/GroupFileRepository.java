package com.studygroup.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.studygroup.backend.entity.GroupFile;

@Repository
public interface GroupFileRepository extends JpaRepository<GroupFile, Long> {
    
    List<GroupFile> findByGroupIdOrderByUploadedAtDesc(Long groupId);
    
    List<GroupFile> findByGroupIdAndUploadedByIdOrderByUploadedAtDesc(Long groupId, Long userId);
    
    Optional<GroupFile> findByIdAndGroupId(Long fileId, Long groupId);
    
    int countByGroupId(Long groupId);
}
