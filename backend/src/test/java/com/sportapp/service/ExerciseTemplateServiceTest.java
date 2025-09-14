package com.sportapp.service;

import com.sportapp.entity.ExerciseTemplate;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.mapper.ExerciseTemplateMapper;
import com.sportapp.mapper.ExerciseSessionMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for ExerciseTemplateService
 */
@ExtendWith(MockitoExtension.class)
class ExerciseTemplateServiceTest {

    @Mock
    private ExerciseTemplateMapper exerciseTemplateMapper;

    @Mock
    private ExerciseSessionMapper exerciseSessionMapper;

    @InjectMocks
    private ExerciseTemplateService exerciseTemplateService;

    private ExerciseTemplate testTemplate;
    private final Long TEST_USER_ID = 1L;
    private final Long TEST_TEMPLATE_ID = 1L;

    @BeforeEach
    void setUp() {
        testTemplate = new ExerciseTemplate();
        testTemplate.setId(TEST_TEMPLATE_ID);
        testTemplate.setUserId(TEST_USER_ID);
        testTemplate.setName("Test Workout Template");
        testTemplate.setDescription("A test workout template");
        testTemplate.setCategory("strength");
        testTemplate.setDifficultyLevel("intermediate");
        testTemplate.setDurationMinutes(45);
        testTemplate.setIsPublic(false);
        testTemplate.setExerciseData("{\"exercises\":[]}");
        testTemplate.setTags("[\"chest\", \"arms\"]");
        testTemplate.setUsedCount(0);
    }

    @Test
    void testGetAccessibleTemplates() {
        // Given
        List<ExerciseTemplate> expectedTemplates = Arrays.asList(testTemplate);
        when(exerciseTemplateMapper.findAccessibleByUserId(TEST_USER_ID)).thenReturn(expectedTemplates);

        // When
        List<ExerciseTemplate> result = exerciseTemplateService.getAccessibleTemplates(TEST_USER_ID);

        // Then
        assertEquals(expectedTemplates, result);
        verify(exerciseTemplateMapper).findAccessibleByUserId(TEST_USER_ID);
    }

    @Test
    void testCreateTemplate() {
        // Given
        ExerciseTemplate newTemplate = new ExerciseTemplate();
        newTemplate.setName("New Template");
        newTemplate.setCategory("cardio");
        newTemplate.setExerciseData("{\"exercises\":[]}");

        when(exerciseTemplateMapper.insert(any(ExerciseTemplate.class))).thenReturn(1);

        // When
        ExerciseTemplate result = exerciseTemplateService.createTemplate(newTemplate, TEST_USER_ID);

        // Then
        assertEquals(TEST_USER_ID, result.getUserId());
        assertEquals(0, result.getUsedCount());
        verify(exerciseTemplateMapper).insert(newTemplate);
    }

    @Test
    void testUpdateTemplate_Success() {
        // Given
        when(exerciseTemplateMapper.doesUserOwnTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(true);
        when(exerciseTemplateMapper.updateById(any(ExerciseTemplate.class))).thenReturn(1);

        testTemplate.setName("Updated Template Name");

        // When
        boolean result = exerciseTemplateService.updateTemplate(testTemplate, TEST_USER_ID);

        // Then
        assertTrue(result);
        assertEquals(TEST_USER_ID, testTemplate.getUserId());
        verify(exerciseTemplateMapper).updateById(testTemplate);
    }

    @Test
    void testUpdateTemplate_NotOwner() {
        // Given
        when(exerciseTemplateMapper.doesUserOwnTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(false);

        // When
        boolean result = exerciseTemplateService.updateTemplate(testTemplate, TEST_USER_ID);

        // Then
        assertFalse(result);
        verify(exerciseTemplateMapper, never()).updateById(any());
    }

    @Test
    void testDeleteTemplate_Success() {
        // Given
        when(exerciseTemplateMapper.doesUserOwnTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(true);
        when(exerciseTemplateMapper.deleteById(TEST_TEMPLATE_ID)).thenReturn(1);

        // When
        boolean result = exerciseTemplateService.deleteTemplate(TEST_TEMPLATE_ID, TEST_USER_ID);

        // Then
        assertTrue(result);
        verify(exerciseTemplateMapper).deleteById(TEST_TEMPLATE_ID);
    }

    @Test
    void testDeleteTemplate_NotOwner() {
        // Given
        when(exerciseTemplateMapper.doesUserOwnTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(false);

        // When
        boolean result = exerciseTemplateService.deleteTemplate(TEST_TEMPLATE_ID, TEST_USER_ID);

        // Then
        assertFalse(result);
        verify(exerciseTemplateMapper, never()).deleteById(any());
    }

    @Test
    void testGetTemplateById_CanAccess() {
        // Given
        when(exerciseTemplateMapper.canUserAccessTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(true);
        when(exerciseTemplateMapper.selectById(TEST_TEMPLATE_ID)).thenReturn(testTemplate);

        // When
        ExerciseTemplate result = exerciseTemplateService.getTemplateById(TEST_TEMPLATE_ID, TEST_USER_ID);

        // Then
        assertEquals(testTemplate, result);
        verify(exerciseTemplateMapper).selectById(TEST_TEMPLATE_ID);
    }

    @Test
    void testGetTemplateById_CannotAccess() {
        // Given
        when(exerciseTemplateMapper.canUserAccessTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(false);

        // When
        ExerciseTemplate result = exerciseTemplateService.getTemplateById(TEST_TEMPLATE_ID, TEST_USER_ID);

        // Then
        assertNull(result);
        verify(exerciseTemplateMapper, never()).selectById(any());
    }

    @Test
    void testCreateSessionFromTemplate_Success() {
        // Given
        LocalDateTime sessionDate = LocalDateTime.now();
        String sessionName = "Test Session";
        String location = "Gym";
        String notes = "Test notes";

        when(exerciseTemplateMapper.canUserAccessTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(true);
        when(exerciseTemplateMapper.selectById(TEST_TEMPLATE_ID)).thenReturn(testTemplate);
        when(exerciseSessionMapper.insert(any(ExerciseSession.class))).thenReturn(1);
        when(exerciseTemplateMapper.incrementUsedCount(TEST_TEMPLATE_ID)).thenReturn(1);

        // When
        ExerciseSession result = exerciseTemplateService.createSessionFromTemplate(
                TEST_TEMPLATE_ID, TEST_USER_ID, sessionDate, sessionName, location, notes);

        // Then
        assertNotNull(result);
        assertEquals(TEST_USER_ID, result.getUserId());
        assertEquals(sessionName, result.getName());
        assertEquals(location, result.getLocation());
        assertEquals(notes, result.getNotes());
        assertEquals("planned", result.getStatus());
        assertEquals(testTemplate.getDurationMinutes(), result.getEstimatedDurationMinutes());

        verify(exerciseSessionMapper).insert(result);
        verify(exerciseTemplateMapper).incrementUsedCount(TEST_TEMPLATE_ID);
    }

    @Test
    void testCreateSessionFromTemplate_CannotAccess() {
        // Given
        when(exerciseTemplateMapper.canUserAccessTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(false);

        // When & Then
        assertThrows(IllegalArgumentException.class, () -> {
            exerciseTemplateService.createSessionFromTemplate(
                    TEST_TEMPLATE_ID, TEST_USER_ID, LocalDateTime.now(), "Test", "Gym", "Notes");
        });

        verify(exerciseSessionMapper, never()).insert(any());
        verify(exerciseTemplateMapper, never()).incrementUsedCount(any());
    }

    @Test
    void testDuplicateTemplate_Success() {
        // Given
        String newName = "Duplicated Template";
        when(exerciseTemplateMapper.canUserAccessTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(true);
        when(exerciseTemplateMapper.selectById(TEST_TEMPLATE_ID)).thenReturn(testTemplate);
        when(exerciseTemplateMapper.insert(any(ExerciseTemplate.class))).thenReturn(1);

        // When
        ExerciseTemplate result = exerciseTemplateService.duplicateTemplate(TEST_TEMPLATE_ID, TEST_USER_ID, newName);

        // Then
        assertNotNull(result);
        assertEquals(TEST_USER_ID, result.getUserId());
        assertEquals(newName, result.getName());
        assertEquals(testTemplate.getDescription(), result.getDescription());
        assertEquals(testTemplate.getCategory(), result.getCategory());
        assertEquals(testTemplate.getExerciseData(), result.getExerciseData());
        assertFalse(result.getIsPublic()); // Copies should be private
        assertEquals(0, result.getUsedCount());

        verify(exerciseTemplateMapper).insert(result);
    }

    @Test
    void testShareTemplate_Success() {
        // Given
        when(exerciseTemplateMapper.doesUserOwnTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(true);
        when(exerciseTemplateMapper.selectById(TEST_TEMPLATE_ID)).thenReturn(testTemplate);
        when(exerciseTemplateMapper.updateById(any(ExerciseTemplate.class))).thenReturn(1);

        // When
        boolean result = exerciseTemplateService.shareTemplate(TEST_TEMPLATE_ID, TEST_USER_ID);

        // Then
        assertTrue(result);
        assertTrue(testTemplate.getIsPublic());
        verify(exerciseTemplateMapper).updateById(testTemplate);
    }

    @Test
    void testGetTemplateStats() {
        // Given
        when(exerciseTemplateMapper.countByUserId(TEST_USER_ID)).thenReturn(5);
        when(exerciseTemplateMapper.countPublicTemplates()).thenReturn(20);
        when(exerciseTemplateMapper.findAccessibleByUserId(TEST_USER_ID)).thenReturn(Arrays.asList(testTemplate));

        // When
        Map<String, Object> result = exerciseTemplateService.getTemplateStats(TEST_USER_ID);

        // Then
        assertEquals(5, result.get("userTemplates"));
        assertEquals(20, result.get("publicTemplates"));
        assertEquals(1, result.get("accessibleTemplates"));
    }

    @Test
    void testSearchTemplates() {
        // Given
        String searchTerm = "strength";
        List<ExerciseTemplate> expectedTemplates = Arrays.asList(testTemplate);
        when(exerciseTemplateMapper.searchByUserIdAndTerm(TEST_USER_ID, "%" + searchTerm + "%"))
                .thenReturn(expectedTemplates);

        // When
        List<ExerciseTemplate> result = exerciseTemplateService.searchTemplates(TEST_USER_ID, searchTerm);

        // Then
        assertEquals(expectedTemplates, result);
        verify(exerciseTemplateMapper).searchByUserIdAndTerm(TEST_USER_ID, "%" + searchTerm + "%");
    }

    @Test
    void testIsValidTemplate_Valid() {
        // When
        boolean result = exerciseTemplateService.isValidTemplate(testTemplate);

        // Then
        assertTrue(result);
    }

    @Test
    void testIsValidTemplate_InvalidName() {
        // Given
        testTemplate.setName("");

        // When
        boolean result = exerciseTemplateService.isValidTemplate(testTemplate);

        // Then
        assertFalse(result);
    }

    @Test
    void testIsValidTemplate_InvalidExerciseData() {
        // Given
        testTemplate.setExerciseData("");

        // When
        boolean result = exerciseTemplateService.isValidTemplate(testTemplate);

        // Then
        assertFalse(result);
    }

    @Test
    void testCanUserAccessTemplate() {
        // Given
        when(exerciseTemplateMapper.canUserAccessTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(true);

        // When
        boolean result = exerciseTemplateService.canUserAccessTemplate(TEST_USER_ID, TEST_TEMPLATE_ID);

        // Then
        assertTrue(result);
        verify(exerciseTemplateMapper).canUserAccessTemplate(TEST_USER_ID, TEST_TEMPLATE_ID);
    }

    @Test
    void testDoesUserOwnTemplate() {
        // Given
        when(exerciseTemplateMapper.doesUserOwnTemplate(TEST_USER_ID, TEST_TEMPLATE_ID)).thenReturn(true);

        // When
        boolean result = exerciseTemplateService.doesUserOwnTemplate(TEST_USER_ID, TEST_TEMPLATE_ID);

        // Then
        assertTrue(result);
        verify(exerciseTemplateMapper).doesUserOwnTemplate(TEST_USER_ID, TEST_TEMPLATE_ID);
    }
}