package com.studygroup.backend.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;

import com.studygroup.backend.entity.StudyGroup;
import com.studygroup.backend.entity.User;
import com.studygroup.backend.repository.CourseRepository;
import com.studygroup.backend.repository.JoinRequestRepository;
import com.studygroup.backend.repository.NotificationRepository;
import com.studygroup.backend.repository.StudyGroupRepository;
import com.studygroup.backend.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class GroupServiceTests {

    @Mock
    private StudyGroupRepository groupRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private JoinRequestRepository joinRequestRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private GroupService groupService;

    private StudyGroup testGroup;
    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setEmail("test@example.com");
        testUser.setName("Test User");

        testGroup = new StudyGroup();
        testGroup.setId(1L);
        testGroup.setName("Test Group");
        testGroup.setDescription("A test study group");
        testGroup.setPrivacy("PUBLIC");
        testGroup.setCreator(testUser);
        testGroup.setMembers(new ArrayList<>());
    }

    @Test
    void testGetAllGroups() {
        List<StudyGroup> groups = new ArrayList<>();
        groups.add(testGroup);
        
        when(groupRepository.findAllByOrderByCreatedAtDesc()).thenReturn(groups);
        
        List<StudyGroup> result = groupService.getAllGroups();
        
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(groupRepository, times(1)).findAllByOrderByCreatedAtDesc();
    }

    @Test
    void testJoinPublicGroup() {
        when(groupRepository.findById(1L)).thenReturn(Optional.of(testGroup));
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(groupRepository.save(any())).thenReturn(testGroup);
        when(notificationRepository.save(any())).thenAnswer(i -> i.getArguments()[0]);
        
        groupService.joinGroup(1L, "test@example.com");
        
        assertTrue(testGroup.getMembers().contains(testUser));
        verify(groupRepository, times(1)).save(any());
    }

    @Test
    void testGetGroupById() {
        when(groupRepository.findById(1L)).thenReturn(Optional.of(testGroup));
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(joinRequestRepository.existsByGroupIdAndUserIdAndStatus(eq(1L), eq(1L), any())).thenReturn(false);
        
        java.util.Map<String, Object> result = groupService.getGroupById(1L, "test@example.com");
        
        assertNotNull(result);
        assertEquals("Test Group", result.get("name"));
    }
}
