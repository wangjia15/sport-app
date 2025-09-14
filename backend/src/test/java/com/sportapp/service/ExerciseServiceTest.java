package com.sportapp.service;

import com.sportapp.entity.ExerciseLog;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.entity.ExerciseType;
import com.sportapp.mapper.ExerciseLogMapper;
import com.sportapp.mapper.ExerciseSessionMapper;
import com.sportapp.mapper.ExerciseTypeMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for ExerciseService
 */
@ExtendWith(MockitoExtension.class)
class ExerciseServiceTest {

    @Mock
    private ExerciseTypeMapper exerciseTypeMapper;

    @Mock
    private ExerciseSessionMapper exerciseSessionMapper;

    @Mock
    private ExerciseLogMapper exerciseLogMapper;

    @InjectMocks
    private ExerciseService exerciseService;

    private ExerciseType testExerciseType;
    private ExerciseSession testSession;
    private ExerciseLog testLog;
    private final Long TEST_USER_ID = 1L;
    private final Long TEST_EXERCISE_TYPE_ID = 1L;
    private final Long TEST_SESSION_ID = 1L;

    @BeforeEach
    void setUp() {
        // Setup test ExerciseType
        testExerciseType = new ExerciseType();
        testExerciseType.setId(TEST_EXERCISE_TYPE_ID);
        testExerciseType.setName("Push-up");
        testExerciseType.setDescription("Basic push-up exercise");
        testExerciseType.setCategory("strength");
        testExerciseType.setMuscleGroups("[\"chest\", \"shoulders\", \"triceps\"]");
        testExerciseType.setEquipmentNeeded("none");
        testExerciseType.setDifficultyLevel("beginner");
        testExerciseType.setIsCustom(false);

        // Setup test ExerciseSession
        testSession = new ExerciseSession();
        testSession.setId(TEST_SESSION_ID);
        testSession.setUserId(TEST_USER_ID);
        testSession.setName("Morning Workout");
        testSession.setSessionDate(LocalDateTime.now());
        testSession.setLocation("home");
        testSession.setStatus("planned");
        testSession.setDurationMinutes(0);
        testSession.setTotalCaloriesBurned(0);

        // Setup test ExerciseLog
        testLog = new ExerciseLog();
        testLog.setId(1L);
        testLog.setSessionId(TEST_SESSION_ID);
        testLog.setExerciseTypeId(TEST_EXERCISE_TYPE_ID);
        testLog.setOrderInSession(1);
        testLog.setSets(3);
        testLog.setRepsPerSet("[12, 10, 8]");
        testLog.setCompleted(true);
    }

    // ======================
    // Exercise Type Tests
    // ======================

    @Test
    void getAccessibleExerciseTypes_ShouldReturnAllAccessibleTypes() {
        // Arrange
        List<ExerciseType> expectedTypes = Arrays.asList(testExerciseType);
        when(exerciseTypeMapper.findAccessibleByUserId(TEST_USER_ID)).thenReturn(expectedTypes);

        // Act
        List<ExerciseType> result = exerciseService.getAccessibleExerciseTypes(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(testExerciseType.getName(), result.get(0).getName());
        verify(exerciseTypeMapper).findAccessibleByUserId(TEST_USER_ID);
    }

    @Test
    void searchExerciseTypes_ShouldReturnMatchingTypes() {
        // Arrange
        String searchTerm = "push";
        List<ExerciseType> expectedTypes = Arrays.asList(testExerciseType);
        when(exerciseTypeMapper.searchAccessibleByUserIdAndTerm(TEST_USER_ID, "%" + searchTerm + "%"))
                .thenReturn(expectedTypes);

        // Act
        List<ExerciseType> result = exerciseService.searchExerciseTypes(TEST_USER_ID, searchTerm);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(testExerciseType.getName(), result.get(0).getName());
        verify(exerciseTypeMapper).searchAccessibleByUserIdAndTerm(TEST_USER_ID, "%" + searchTerm + "%");
    }

    @Test
    void createCustomExerciseType_ShouldSetCustomFieldsAndInsert() {
        // Arrange
        ExerciseType customType = new ExerciseType();
        customType.setName("Custom Exercise");
        customType.setDescription("My custom exercise");
        customType.setCategory("strength");

        when(exerciseTypeMapper.insert(any(ExerciseType.class))).thenReturn(1);

        // Act
        ExerciseType result = exerciseService.createCustomExerciseType(customType, TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertTrue(result.getIsCustom());
        assertEquals(TEST_USER_ID, result.getCreatedBy());
        assertEquals("Custom Exercise", result.getName());
        verify(exerciseTypeMapper).insert(any(ExerciseType.class));
    }

    @Test
    void updateCustomExerciseType_WithValidOwnership_ShouldUpdate() {
        // Arrange
        ExerciseType existingCustomType = new ExerciseType();
        existingCustomType.setId(2L);
        existingCustomType.setName("Old Name");
        existingCustomType.setIsCustom(true);
        existingCustomType.setCreatedBy(TEST_USER_ID);

        ExerciseType updateData = new ExerciseType();
        updateData.setId(2L);
        updateData.setName("New Name");

        when(exerciseTypeMapper.selectById(2L)).thenReturn(existingCustomType);
        when(exerciseTypeMapper.updateById(updateData)).thenReturn(1);

        // Act
        boolean result = exerciseService.updateCustomExerciseType(updateData, TEST_USER_ID);

        // Assert
        assertTrue(result);
        verify(exerciseTypeMapper).selectById(2L);
        verify(exerciseTypeMapper).updateById(updateData);
    }

    @Test
    void updateCustomExerciseType_WithInvalidOwnership_ShouldReturnFalse() {
        // Arrange
        ExerciseType existingType = new ExerciseType();
        existingType.setId(2L);
        existingType.setIsCustom(false); // Not custom

        ExerciseType updateData = new ExerciseType();
        updateData.setId(2L);
        updateData.setName("New Name");

        when(exerciseTypeMapper.selectById(2L)).thenReturn(existingType);

        // Act
        boolean result = exerciseService.updateCustomExerciseType(updateData, TEST_USER_ID);

        // Assert
        assertFalse(result);
        verify(exerciseTypeMapper).selectById(2L);
        verify(exerciseTypeMapper, never()).updateById(any());
    }

    @Test
    void deleteCustomExerciseType_WithValidOwnership_ShouldDelete() {
        // Arrange
        ExerciseType customType = new ExerciseType();
        customType.setId(2L);
        customType.setIsCustom(true);
        customType.setCreatedBy(TEST_USER_ID);

        when(exerciseTypeMapper.selectById(2L)).thenReturn(customType);
        when(exerciseTypeMapper.deleteById(2L)).thenReturn(1);

        // Act
        boolean result = exerciseService.deleteCustomExerciseType(2L, TEST_USER_ID);

        // Assert
        assertTrue(result);
        verify(exerciseTypeMapper).selectById(2L);
        verify(exerciseTypeMapper).deleteById(2L);
    }

    @Test
    void getPredefinedExerciseTypes_ShouldReturnOnlyPredefined() {
        // Arrange
        List<ExerciseType> predefinedTypes = Arrays.asList(testExerciseType);
        when(exerciseTypeMapper.findPredefined()).thenReturn(predefinedTypes);

        // Act
        List<ExerciseType> result = exerciseService.getPredefinedExerciseTypes();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertFalse(result.get(0).getIsCustom());
        verify(exerciseTypeMapper).findPredefined();
    }

    // ======================
    // Exercise Session Tests
    // ======================

    @Test
    void getUserSessions_ShouldReturnUserSessions() {
        // Arrange
        List<ExerciseSession> expectedSessions = Arrays.asList(testSession);
        when(exerciseSessionMapper.findByUserId(TEST_USER_ID)).thenReturn(expectedSessions);

        // Act
        List<ExerciseSession> result = exerciseService.getUserSessions(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(testSession.getName(), result.get(0).getName());
        verify(exerciseSessionMapper).findByUserId(TEST_USER_ID);
    }

    @Test
    void createSession_ShouldInsertAndReturnSession() {
        // Arrange
        ExerciseSession newSession = new ExerciseSession();
        newSession.setUserId(TEST_USER_ID);
        newSession.setName("New Workout");
        newSession.setSessionDate(LocalDateTime.now());

        when(exerciseSessionMapper.insert(any(ExerciseSession.class))).thenReturn(1);

        // Act
        ExerciseSession result = exerciseService.createSession(newSession);

        // Assert
        assertNotNull(result);
        assertEquals("New Workout", result.getName());
        verify(exerciseSessionMapper).insert(newSession);
    }

    @Test
    void updateSession_WithValidOwnership_ShouldUpdate() {
        // Arrange
        ExerciseSession updateData = new ExerciseSession();
        updateData.setId(TEST_SESSION_ID);
        updateData.setName("Updated Workout");

        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(testSession);
        when(exerciseSessionMapper.updateById(updateData)).thenReturn(1);

        // Act
        boolean result = exerciseService.updateSession(updateData, TEST_USER_ID);

        // Assert
        assertTrue(result);
        verify(exerciseSessionMapper).selectById(TEST_SESSION_ID);
        verify(exerciseSessionMapper).updateById(updateData);
    }

    @Test
    void updateSession_WithInvalidOwnership_ShouldReturnFalse() {
        // Arrange
        ExerciseSession otherUserSession = new ExerciseSession();
        otherUserSession.setId(TEST_SESSION_ID);
        otherUserSession.setUserId(999L); // Different user

        ExerciseSession updateData = new ExerciseSession();
        updateData.setId(TEST_SESSION_ID);
        updateData.setName("Updated Workout");

        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(otherUserSession);

        // Act
        boolean result = exerciseService.updateSession(updateData, TEST_USER_ID);

        // Assert
        assertFalse(result);
        verify(exerciseSessionMapper).selectById(TEST_SESSION_ID);
        verify(exerciseSessionMapper, never()).updateById(any());
    }

    @Test
    void startSession_WithValidSession_ShouldUpdateStatus() {
        // Arrange
        when(exerciseSessionMapper.updateSessionStatus(TEST_SESSION_ID, TEST_USER_ID, "in_progress"))
                .thenReturn(1);

        // Act
        boolean result = exerciseService.startSession(TEST_SESSION_ID, TEST_USER_ID);

        // Assert
        assertTrue(result);
        verify(exerciseSessionMapper).updateSessionStatus(TEST_SESSION_ID, TEST_USER_ID, "in_progress");
    }

    @Test
    void completeSession_WithValidParameters_ShouldUpdateCompletion() {
        // Arrange
        Integer duration = 45;
        Integer calories = 300;
        when(exerciseSessionMapper.updateSessionCompletion(TEST_SESSION_ID, TEST_USER_ID, duration, calories, "completed"))
                .thenReturn(1);

        // Act
        boolean result = exerciseService.completeSession(TEST_SESSION_ID, TEST_USER_ID, duration, calories);

        // Assert
        assertTrue(result);
        verify(exerciseSessionMapper).updateSessionCompletion(TEST_SESSION_ID, TEST_USER_ID, duration, calories, "completed");
    }

    @Test
    void getActiveSession_ShouldReturnInProgressSession() {
        // Arrange
        testSession.setStatus("in_progress");
        when(exerciseSessionMapper.findActiveSessionByUserId(TEST_USER_ID)).thenReturn(testSession);

        // Act
        ExerciseSession result = exerciseService.getActiveSession(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals("in_progress", result.getStatus());
        verify(exerciseSessionMapper).findActiveSessionByUserId(TEST_USER_ID);
    }

    @Test
    void getWorkoutStats_ShouldReturnStatistics() {
        // Arrange
        LocalDateTime startDate = LocalDateTime.now().minusDays(30);
        LocalDateTime endDate = LocalDateTime.now();
        Map<String, Object> expectedStats = Map.of(
                "session_count", 5,
                "total_minutes", 225,
                "total_calories", 1500
        );
        when(exerciseSessionMapper.getWorkoutStatsByUserIdAndDateRange(TEST_USER_ID, startDate, endDate))
                .thenReturn(expectedStats);

        // Act
        Map<String, Object> result = exerciseService.getWorkoutStats(TEST_USER_ID, startDate, endDate);

        // Assert
        assertNotNull(result);
        assertEquals(5, result.get("session_count"));
        assertEquals(225, result.get("total_minutes"));
        assertEquals(1500, result.get("total_calories"));
        verify(exerciseSessionMapper).getWorkoutStatsByUserIdAndDateRange(TEST_USER_ID, startDate, endDate);
    }

    // ======================
    // Exercise Log Tests
    // ======================

    @Test
    void getSessionExercises_ShouldReturnLogsForSession() {
        // Arrange
        List<ExerciseLog> expectedLogs = Arrays.asList(testLog);
        when(exerciseLogMapper.findBySessionId(TEST_SESSION_ID)).thenReturn(expectedLogs);

        // Act
        List<ExerciseLog> result = exerciseService.getSessionExercises(TEST_SESSION_ID);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(testLog.getExerciseTypeId(), result.get(0).getExerciseTypeId());
        verify(exerciseLogMapper).findBySessionId(TEST_SESSION_ID);
    }

    @Test
    void addExerciseToSession_WithValidSession_ShouldCreateLog() {
        // Arrange
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(testSession);
        when(exerciseLogMapper.countBySessionId(TEST_SESSION_ID)).thenReturn(0);
        when(exerciseLogMapper.insert(any(ExerciseLog.class))).thenReturn(1);

        // Act
        ExerciseLog result = exerciseService.addExerciseToSession(TEST_SESSION_ID, TEST_EXERCISE_TYPE_ID, null);

        // Assert
        assertNotNull(result);
        assertEquals(TEST_SESSION_ID, result.getSessionId());
        assertEquals(TEST_EXERCISE_TYPE_ID, result.getExerciseTypeId());
        assertEquals(1, result.getOrderInSession()); // Should be 1 (first exercise)
        assertFalse(result.getCompleted()); // Should start as incomplete
        verify(exerciseLogMapper).insert(any(ExerciseLog.class));
    }

    @Test
    void addExerciseToSession_WithSpecificOrder_ShouldUseGivenOrder() {
        // Arrange
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(testSession);
        when(exerciseLogMapper.insert(any(ExerciseLog.class))).thenReturn(1);

        // Act
        ExerciseLog result = exerciseService.addExerciseToSession(TEST_SESSION_ID, TEST_EXERCISE_TYPE_ID, 3);

        // Assert
        assertNotNull(result);
        assertEquals(3, result.getOrderInSession());
        verify(exerciseLogMapper, never()).countBySessionId(TEST_SESSION_ID); // Should not count when order is provided
        verify(exerciseLogMapper).insert(any(ExerciseLog.class));
    }

    @Test
    void addExerciseToSession_WithInvalidSession_ShouldThrowException() {
        // Arrange
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(null);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            exerciseService.addExerciseToSession(TEST_SESSION_ID, TEST_EXERCISE_TYPE_ID, null);
        });

        verify(exerciseLogMapper, never()).insert(any(ExerciseLog.class));
    }

    @Test
    void updateStrengthExercise_WithValidParameters_ShouldUpdate() {
        // Arrange
        Long logId = 1L;
        Integer sets = 3;
        String repsPerSet = "[12, 10, 8]";
        String weightKg = "[50, 55, 60]";
        Integer restSeconds = 90;
        String notes = "Felt strong today";
        Integer perceivedExertion = 7;
        Boolean completed = true;

        when(exerciseLogMapper.updateStrengthExerciseLog(logId, sets, repsPerSet, weightKg,
                restSeconds, notes, perceivedExertion, completed)).thenReturn(1);

        // Act
        boolean result = exerciseService.updateStrengthExercise(logId, sets, repsPerSet, weightKg,
                restSeconds, notes, perceivedExertion, completed);

        // Assert
        assertTrue(result);
        verify(exerciseLogMapper).updateStrengthExerciseLog(logId, sets, repsPerSet, weightKg,
                restSeconds, notes, perceivedExertion, completed);
    }

    @Test
    void updateCardioExercise_WithValidParameters_ShouldUpdate() {
        // Arrange
        Long logId = 1L;
        Integer durationMinutes = 30;
        Double distanceKm = 5.0;
        Integer caloriesBurned = 250;
        Integer averageHeartRate = 150;
        Integer maxHeartRate = 170;
        String notes = "Good pace";
        Integer perceivedExertion = 6;
        Boolean completed = true;

        when(exerciseLogMapper.updateCardioExerciseLog(logId, durationMinutes, distanceKm, caloriesBurned,
                averageHeartRate, maxHeartRate, notes, perceivedExertion, completed)).thenReturn(1);

        // Act
        boolean result = exerciseService.updateCardioExercise(logId, durationMinutes, distanceKm, caloriesBurned,
                averageHeartRate, maxHeartRate, notes, perceivedExertion, completed);

        // Assert
        assertTrue(result);
        verify(exerciseLogMapper).updateCardioExerciseLog(logId, durationMinutes, distanceKm, caloriesBurned,
                averageHeartRate, maxHeartRate, notes, perceivedExertion, completed);
    }

    @Test
    void removeExerciseFromSession_WithValidOwnership_ShouldDelete() {
        // Arrange
        when(exerciseLogMapper.selectById(1L)).thenReturn(testLog);
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(testSession);
        when(exerciseLogMapper.deleteById(1L)).thenReturn(1);

        // Act
        boolean result = exerciseService.removeExerciseFromSession(1L, TEST_USER_ID);

        // Assert
        assertTrue(result);
        verify(exerciseLogMapper).deleteById(1L);
    }

    @Test
    void removeExerciseFromSession_WithInvalidOwnership_ShouldReturnFalse() {
        // Arrange
        ExerciseSession otherUserSession = new ExerciseSession();
        otherUserSession.setUserId(999L); // Different user

        when(exerciseLogMapper.selectById(1L)).thenReturn(testLog);
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(otherUserSession);

        // Act
        boolean result = exerciseService.removeExerciseFromSession(1L, TEST_USER_ID);

        // Assert
        assertFalse(result);
        verify(exerciseLogMapper, never()).deleteById(any());
    }

    // ======================
    // Statistics Tests
    // ======================

    @Test
    void getUserOverallStats_ShouldReturnCompleteStatistics() {
        // Arrange
        when(exerciseSessionMapper.countByUserIdAndStatus(TEST_USER_ID, "completed")).thenReturn(10);
        when(exerciseSessionMapper.getTotalWorkoutMinutesByUserId(TEST_USER_ID)).thenReturn(600);
        when(exerciseSessionMapper.getTotalCaloriesBurnedByUserId(TEST_USER_ID)).thenReturn(5000);
        when(exerciseTypeMapper.countCustomByUserId(TEST_USER_ID)).thenReturn(3);

        // Act
        Map<String, Object> result = exerciseService.getUserOverallStats(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(10, result.get("totalSessions"));
        assertEquals(600, result.get("totalWorkoutMinutes"));
        assertEquals(5000, result.get("totalCalories"));
        assertEquals(3, result.get("customExerciseCount"));
    }

    @Test
    void getExerciseTypeStats_ForStrengthExercise_ShouldReturnStrengthStats() {
        // Arrange
        testExerciseType.setCategory("strength");
        Map<String, Object> strengthStats = Map.of(
                "total_sessions", 5,
                "total_sets", 45
        );

        when(exerciseTypeMapper.selectById(TEST_EXERCISE_TYPE_ID)).thenReturn(testExerciseType);
        when(exerciseLogMapper.getStrengthExerciseStats(TEST_USER_ID, TEST_EXERCISE_TYPE_ID))
                .thenReturn(strengthStats);
        when(exerciseLogMapper.getMaxPerceivedExertion(TEST_USER_ID, TEST_EXERCISE_TYPE_ID)).thenReturn(8);

        // Act
        Map<String, Object> result = exerciseService.getExerciseTypeStats(TEST_USER_ID, TEST_EXERCISE_TYPE_ID);

        // Assert
        assertNotNull(result);
        assertEquals(5, result.get("total_sessions"));
        assertEquals(45, result.get("total_sets"));
        assertEquals(8, result.get("maxPerceivedExertion"));
        verify(exerciseLogMapper).getStrengthExerciseStats(TEST_USER_ID, TEST_EXERCISE_TYPE_ID);
    }

    @Test
    void getExerciseTypeStats_ForCardioExercise_ShouldReturnCardioStats() {
        // Arrange
        testExerciseType.setCategory("cardio");
        Map<String, Object> cardioStats = Map.of(
                "total_sessions", 8,
                "total_duration", 240,
                "total_distance", 25.5
        );

        when(exerciseTypeMapper.selectById(TEST_EXERCISE_TYPE_ID)).thenReturn(testExerciseType);
        when(exerciseLogMapper.getCardioExerciseStats(TEST_USER_ID, TEST_EXERCISE_TYPE_ID))
                .thenReturn(cardioStats);
        when(exerciseLogMapper.getMaxPerceivedExertion(TEST_USER_ID, TEST_EXERCISE_TYPE_ID)).thenReturn(9);

        // Act
        Map<String, Object> result = exerciseService.getExerciseTypeStats(TEST_USER_ID, TEST_EXERCISE_TYPE_ID);

        // Assert
        assertNotNull(result);
        assertEquals(8, result.get("total_sessions"));
        assertEquals(240, result.get("total_duration"));
        assertEquals(25.5, result.get("total_distance"));
        assertEquals(9, result.get("maxPerceivedExertion"));
        verify(exerciseLogMapper).getCardioExerciseStats(TEST_USER_ID, TEST_EXERCISE_TYPE_ID);
    }

    // ======================
    // Validation Tests
    // ======================

    @Test
    void canUserAccessExerciseType_ForPredefinedType_ShouldReturnTrue() {
        // Arrange
        when(exerciseTypeMapper.selectById(TEST_EXERCISE_TYPE_ID)).thenReturn(testExerciseType);

        // Act
        boolean result = exerciseService.canUserAccessExerciseType(TEST_USER_ID, TEST_EXERCISE_TYPE_ID);

        // Assert
        assertTrue(result);
    }

    @Test
    void canUserAccessExerciseType_ForOwnCustomType_ShouldReturnTrue() {
        // Arrange
        testExerciseType.setIsCustom(true);
        testExerciseType.setCreatedBy(TEST_USER_ID);
        when(exerciseTypeMapper.selectById(TEST_EXERCISE_TYPE_ID)).thenReturn(testExerciseType);

        // Act
        boolean result = exerciseService.canUserAccessExerciseType(TEST_USER_ID, TEST_EXERCISE_TYPE_ID);

        // Assert
        assertTrue(result);
    }

    @Test
    void canUserAccessExerciseType_ForOtherUserCustomType_ShouldReturnFalse() {
        // Arrange
        testExerciseType.setIsCustom(true);
        testExerciseType.setCreatedBy(999L); // Different user
        when(exerciseTypeMapper.selectById(TEST_EXERCISE_TYPE_ID)).thenReturn(testExerciseType);

        // Act
        boolean result = exerciseService.canUserAccessExerciseType(TEST_USER_ID, TEST_EXERCISE_TYPE_ID);

        // Assert
        assertFalse(result);
    }

    @Test
    void doesUserOwnSession_ForOwnSession_ShouldReturnTrue() {
        // Arrange
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(testSession);

        // Act
        boolean result = exerciseService.doesUserOwnSession(TEST_USER_ID, TEST_SESSION_ID);

        // Assert
        assertTrue(result);
    }

    @Test
    void doesUserOwnSession_ForOtherUserSession_ShouldReturnFalse() {
        // Arrange
        testSession.setUserId(999L); // Different user
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(testSession);

        // Act
        boolean result = exerciseService.doesUserOwnSession(TEST_USER_ID, TEST_SESSION_ID);

        // Assert
        assertFalse(result);
    }

    @Test
    void canUserModifyExerciseLog_ForOwnLog_ShouldReturnTrue() {
        // Arrange
        when(exerciseLogMapper.selectById(1L)).thenReturn(testLog);
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(testSession);

        // Act
        boolean result = exerciseService.canUserModifyExerciseLog(TEST_USER_ID, 1L);

        // Assert
        assertTrue(result);
    }

    @Test
    void canUserModifyExerciseLog_ForOtherUserLog_ShouldReturnFalse() {
        // Arrange
        testSession.setUserId(999L); // Different user
        when(exerciseLogMapper.selectById(1L)).thenReturn(testLog);
        when(exerciseSessionMapper.selectById(TEST_SESSION_ID)).thenReturn(testSession);

        // Act
        boolean result = exerciseService.canUserModifyExerciseLog(TEST_USER_ID, 1L);

        // Assert
        assertFalse(result);
    }
}