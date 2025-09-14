package com.sportapp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.sportapp.entity.ExerciseLog;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.entity.ExerciseType;
import com.sportapp.service.ExerciseService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Comprehensive integration tests for ExerciseController
 */
@WebMvcTest(ExerciseController.class)
class ExerciseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ExerciseService exerciseService;

    private ObjectMapper objectMapper;
    private ExerciseType testExerciseType;
    private ExerciseSession testSession;
    private ExerciseLog testLog;
    private final Long TEST_USER_ID = 1L;
    private final DateTimeFormatter ISO_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());

        // Setup test data
        testExerciseType = new ExerciseType();
        testExerciseType.setId(1L);
        testExerciseType.setName("Push-up");
        testExerciseType.setDescription("Basic push-up exercise");
        testExerciseType.setCategory("strength");
        testExerciseType.setMuscleGroups("[\"chest\", \"shoulders\", \"triceps\"]");
        testExerciseType.setEquipmentNeeded("none");
        testExerciseType.setDifficultyLevel("beginner");
        testExerciseType.setIsCustom(false);

        testSession = new ExerciseSession();
        testSession.setId(1L);
        testSession.setUserId(TEST_USER_ID);
        testSession.setName("Morning Workout");
        testSession.setSessionDate(LocalDateTime.now());
        testSession.setLocation("home");
        testSession.setStatus("planned");
        testSession.setDurationMinutes(0);
        testSession.setTotalCaloriesBurned(0);

        testLog = new ExerciseLog();
        testLog.setId(1L);
        testLog.setSessionId(1L);
        testLog.setExerciseTypeId(1L);
        testLog.setOrderInSession(1);
        testLog.setSets(3);
        testLog.setRepsPerSet("[12, 10, 8]");
        testLog.setCompleted(true);
    }

    // ======================
    // Exercise Types Tests
    // ======================

    @Test
    void getExerciseTypes_ShouldReturnAllTypes() throws Exception {
        // Arrange
        List<ExerciseType> exerciseTypes = Arrays.asList(testExerciseType);
        when(exerciseService.getAccessibleExerciseTypes(TEST_USER_ID)).thenReturn(exerciseTypes);

        // Act & Assert
        mockMvc.perform(get("/exercises/types"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Push-up"))
                .andExpect(jsonPath("$[0].category").value("strength"))
                .andExpect(jsonPath("$[0].isCustom").value(false));

        verify(exerciseService).getAccessibleExerciseTypes(TEST_USER_ID);
    }

    @Test
    void getExerciseTypes_WithCategoryFilter_ShouldReturnFilteredTypes() throws Exception {
        // Arrange
        List<ExerciseType> strengthTypes = Arrays.asList(testExerciseType);
        when(exerciseService.getExerciseTypesByCategory(TEST_USER_ID, "strength")).thenReturn(strengthTypes);

        // Act & Assert
        mockMvc.perform(get("/exercises/types")
                        .param("category", "strength"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].category").value("strength"));

        verify(exerciseService).getExerciseTypesByCategory(TEST_USER_ID, "strength");
    }

    @Test
    void getExerciseTypes_WithSearchTerm_ShouldReturnMatchingTypes() throws Exception {
        // Arrange
        List<ExerciseType> searchResults = Arrays.asList(testExerciseType);
        when(exerciseService.searchExerciseTypes(TEST_USER_ID, "push")).thenReturn(searchResults);

        // Act & Assert
        mockMvc.perform(get("/exercises/types")
                        .param("search", "push"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].name").value("Push-up"));

        verify(exerciseService).searchExerciseTypes(TEST_USER_ID, "push");
    }

    @Test
    void getExerciseTypes_WithCustomOnlyFilter_ShouldReturnCustomTypes() throws Exception {
        // Arrange
        ExerciseType customType = new ExerciseType();
        customType.setId(2L);
        customType.setName("My Custom Exercise");
        customType.setIsCustom(true);
        customType.setCreatedBy(TEST_USER_ID);

        List<ExerciseType> customTypes = Arrays.asList(customType);
        when(exerciseService.getCustomExerciseTypes(TEST_USER_ID)).thenReturn(customTypes);

        // Act & Assert
        mockMvc.perform(get("/exercises/types")
                        .param("customOnly", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].isCustom").value(true));

        verify(exerciseService).getCustomExerciseTypes(TEST_USER_ID);
    }

    @Test
    void getPredefinedExerciseTypes_ShouldReturnOnlyPredefined() throws Exception {
        // Arrange
        List<ExerciseType> predefinedTypes = Arrays.asList(testExerciseType);
        when(exerciseService.getPredefinedExerciseTypes()).thenReturn(predefinedTypes);

        // Act & Assert
        mockMvc.perform(get("/exercises/types/predefined"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].isCustom").value(false));

        verify(exerciseService).getPredefinedExerciseTypes();
    }

    @Test
    void getExerciseType_WithValidId_ShouldReturnType() throws Exception {
        // Arrange
        when(exerciseService.canUserAccessExerciseType(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.getById(1L)).thenReturn(testExerciseType);

        // Act & Assert
        mockMvc.perform(get("/exercises/types/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Push-up"));

        verify(exerciseService).canUserAccessExerciseType(TEST_USER_ID, 1L);
        verify(exerciseService).getById(1L);
    }

    @Test
    void getExerciseType_WithInvalidAccess_ShouldReturnNotFound() throws Exception {
        // Arrange
        when(exerciseService.canUserAccessExerciseType(TEST_USER_ID, 1L)).thenReturn(false);

        // Act & Assert
        mockMvc.perform(get("/exercises/types/1"))
                .andExpect(status().isNotFound());

        verify(exerciseService).canUserAccessExerciseType(TEST_USER_ID, 1L);
        verify(exerciseService, never()).getById(any());
    }

    @Test
    void createCustomExerciseType_WithValidData_ShouldCreateType() throws Exception {
        // Arrange
        ExerciseType newType = new ExerciseType();
        newType.setName("Custom Exercise");
        newType.setDescription("My custom exercise");
        newType.setCategory("strength");

        ExerciseType createdType = new ExerciseType();
        createdType.setId(2L);
        createdType.setName("Custom Exercise");
        createdType.setDescription("My custom exercise");
        createdType.setCategory("strength");
        createdType.setIsCustom(true);
        createdType.setCreatedBy(TEST_USER_ID);

        when(exerciseService.createCustomExerciseType(any(ExerciseType.class), eq(TEST_USER_ID)))
                .thenReturn(createdType);

        // Act & Assert
        mockMvc.perform(post("/exercises/types")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newType)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.name").value("Custom Exercise"))
                .andExpect(jsonPath("$.isCustom").value(true))
                .andExpect(jsonPath("$.createdBy").value(TEST_USER_ID));

        verify(exerciseService).createCustomExerciseType(any(ExerciseType.class), eq(TEST_USER_ID));
    }

    @Test
    void updateCustomExerciseType_WithValidOwnership_ShouldUpdateType() throws Exception {
        // Arrange
        ExerciseType updateData = new ExerciseType();
        updateData.setName("Updated Exercise");
        updateData.setDescription("Updated description");

        when(exerciseService.updateCustomExerciseType(any(ExerciseType.class), eq(TEST_USER_ID)))
                .thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/exercises/types/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateData)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Exercise"));

        verify(exerciseService).updateCustomExerciseType(any(ExerciseType.class), eq(TEST_USER_ID));
    }

    @Test
    void updateCustomExerciseType_WithInvalidOwnership_ShouldReturnNotFound() throws Exception {
        // Arrange
        ExerciseType updateData = new ExerciseType();
        updateData.setName("Updated Exercise");

        when(exerciseService.updateCustomExerciseType(any(ExerciseType.class), eq(TEST_USER_ID)))
                .thenReturn(false);

        // Act & Assert
        mockMvc.perform(put("/exercises/types/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateData)))
                .andExpect(status().isNotFound());

        verify(exerciseService).updateCustomExerciseType(any(ExerciseType.class), eq(TEST_USER_ID));
    }

    @Test
    void deleteCustomExerciseType_WithValidOwnership_ShouldDeleteType() throws Exception {
        // Arrange
        when(exerciseService.deleteCustomExerciseType(1L, TEST_USER_ID)).thenReturn(true);

        // Act & Assert
        mockMvc.perform(delete("/exercises/types/1"))
                .andExpect(status().isNoContent());

        verify(exerciseService).deleteCustomExerciseType(1L, TEST_USER_ID);
    }

    @Test
    void getExerciseTypeStats_WithValidType_ShouldReturnStats() throws Exception {
        // Arrange
        Map<String, Object> stats = new HashMap<>();
        stats.put("total_sessions", 10);
        stats.put("total_sets", 30);
        stats.put("maxPerceivedExertion", 8);

        when(exerciseService.canUserAccessExerciseType(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.getExerciseTypeStats(TEST_USER_ID, 1L)).thenReturn(stats);

        // Act & Assert
        mockMvc.perform(get("/exercises/types/1/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total_sessions").value(10))
                .andExpect(jsonPath("$.total_sets").value(30))
                .andExpected(jsonPath("$.maxPerceivedExertion").value(8));

        verify(exerciseService).canUserAccessExerciseType(TEST_USER_ID, 1L);
        verify(exerciseService).getExerciseTypeStats(TEST_USER_ID, 1L);
    }

    // ======================
    // Exercise Sessions Tests
    // ======================

    @Test
    void getSessions_ShouldReturnAllSessions() throws Exception {
        // Arrange
        List<ExerciseSession> sessions = Arrays.asList(testSession);
        when(exerciseService.getUserSessions(TEST_USER_ID)).thenReturn(sessions);

        // Act & Assert
        mockMvc.perform(get("/exercises/sessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Morning Workout"))
                .andExpect(jsonPath("$[0].status").value("planned"));

        verify(exerciseService).getUserSessions(TEST_USER_ID);
    }

    @Test
    void getSessions_WithStatusFilter_ShouldReturnFilteredSessions() throws Exception {
        // Arrange
        List<ExerciseSession> plannedSessions = Arrays.asList(testSession);
        when(exerciseService.getSessionsByStatus(TEST_USER_ID, "planned")).thenReturn(plannedSessions);

        // Act & Assert
        mockMvc.perform(get("/exercises/sessions")
                        .param("status", "planned"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].status").value("planned"));

        verify(exerciseService).getSessionsByStatus(TEST_USER_ID, "planned");
    }

    @Test
    void getSessions_WithDateRange_ShouldReturnSessionsInRange() throws Exception {
        // Arrange
        LocalDateTime startDate = LocalDateTime.now().minusDays(7);
        LocalDateTime endDate = LocalDateTime.now();
        List<ExerciseSession> sessions = Arrays.asList(testSession);

        when(exerciseService.getSessionsByDateRange(TEST_USER_ID, any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(sessions);

        // Act & Assert
        mockMvc.perform(get("/exercises/sessions")
                        .param("startDate", startDate.format(ISO_FORMATTER))
                        .param("endDate", endDate.format(ISO_FORMATTER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").value(1));

        verify(exerciseService).getSessionsByDateRange(eq(TEST_USER_ID), any(LocalDateTime.class), any(LocalDateTime.class));
    }

    @Test
    void getSessions_WithLimit_ShouldReturnRecentSessions() throws Exception {
        // Arrange
        List<ExerciseSession> recentSessions = Arrays.asList(testSession);
        when(exerciseService.getRecentSessions(TEST_USER_ID, 5)).thenReturn(recentSessions);

        // Act & Assert
        mockMvc.perform(get("/exercises/sessions")
                        .param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").value(1));

        verify(exerciseService).getRecentSessions(TEST_USER_ID, 5);
    }

    @Test
    void getSession_WithValidId_ShouldReturnSession() throws Exception {
        // Arrange
        when(exerciseService.doesUserOwnSession(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.getById(1L)).thenReturn(testSession);

        // Act & Assert
        mockMvc.perform(get("/exercises/sessions/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Morning Workout"));

        verify(exerciseService).doesUserOwnSession(TEST_USER_ID, 1L);
        verify(exerciseService).getById(1L);
    }

    @Test
    void createSession_WithValidData_ShouldCreateSession() throws Exception {
        // Arrange
        ExerciseSession newSession = new ExerciseSession();
        newSession.setName("New Workout");
        newSession.setSessionDate(LocalDateTime.now());
        newSession.setLocation("gym");

        ExerciseSession createdSession = new ExerciseSession();
        createdSession.setId(2L);
        createdSession.setUserId(TEST_USER_ID);
        createdSession.setName("New Workout");
        createdSession.setSessionDate(newSession.getSessionDate());
        createdSession.setLocation("gym");

        when(exerciseService.createSession(any(ExerciseSession.class))).thenReturn(createdSession);

        // Act & Assert
        mockMvc.perform(post("/exercises/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newSession)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.name").value("New Workout"))
                .andExpect(jsonPath("$.userId").value(TEST_USER_ID));

        verify(exerciseService).createSession(any(ExerciseSession.class));
    }

    @Test
    void updateSession_WithValidOwnership_ShouldUpdateSession() throws Exception {
        // Arrange
        ExerciseSession updateData = new ExerciseSession();
        updateData.setName("Updated Workout");
        updateData.setLocation("updated location");

        when(exerciseService.updateSession(any(ExerciseSession.class), eq(TEST_USER_ID))).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/exercises/sessions/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateData)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Workout"));

        verify(exerciseService).updateSession(any(ExerciseSession.class), eq(TEST_USER_ID));
    }

    @Test
    void deleteSession_WithValidOwnership_ShouldDeleteSession() throws Exception {
        // Arrange
        when(exerciseService.deleteSession(1L, TEST_USER_ID)).thenReturn(true);

        // Act & Assert
        mockMvc.perform(delete("/exercises/sessions/1"))
                .andExpect(status().isNoContent());

        verify(exerciseService).deleteSession(1L, TEST_USER_ID);
    }

    @Test
    void startSession_WithValidSession_ShouldStartSession() throws Exception {
        // Arrange
        when(exerciseService.startSession(1L, TEST_USER_ID)).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/exercises/sessions/1/start"))
                .andExpect(status().isOk());

        verify(exerciseService).startSession(1L, TEST_USER_ID);
    }

    @Test
    void completeSession_WithValidData_ShouldCompleteSession() throws Exception {
        // Arrange
        when(exerciseService.completeSession(1L, TEST_USER_ID, 45, 300)).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/exercises/sessions/1/complete")
                        .param("durationMinutes", "45")
                        .param("caloriesBurned", "300"))
                .andExpect(status().isOk());

        verify(exerciseService).completeSession(1L, TEST_USER_ID, 45, 300);
    }

    @Test
    void getActiveSession_ShouldReturnActiveSession() throws Exception {
        // Arrange
        testSession.setStatus("in_progress");
        when(exerciseService.getActiveSession(TEST_USER_ID)).thenReturn(testSession);

        // Act & Assert
        mockMvc.perform(get("/exercises/sessions/active"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("in_progress"));

        verify(exerciseService).getActiveSession(TEST_USER_ID);
    }

    @Test
    void getActiveSession_WhenNoActiveSession_ShouldReturnNotFound() throws Exception {
        // Arrange
        when(exerciseService.getActiveSession(TEST_USER_ID)).thenReturn(null);

        // Act & Assert
        mockMvc.perform(get("/exercises/sessions/active"))
                .andExpect(status().isNotFound());

        verify(exerciseService).getActiveSession(TEST_USER_ID);
    }

    // ======================
    // Exercise Logs Tests
    // ======================

    @Test
    void getSessionExercises_WithValidSession_ShouldReturnLogs() throws Exception {
        // Arrange
        List<ExerciseLog> logs = Arrays.asList(testLog);
        when(exerciseService.doesUserOwnSession(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.getSessionExercises(1L)).thenReturn(logs);

        // Act & Assert
        mockMvc.perform(get("/exercises/sessions/1/logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].exerciseTypeId").value(1));

        verify(exerciseService).doesUserOwnSession(TEST_USER_ID, 1L);
        verify(exerciseService).getSessionExercises(1L);
    }

    @Test
    void addExerciseToSession_WithValidData_ShouldAddExercise() throws Exception {
        // Arrange
        when(exerciseService.doesUserOwnSession(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.canUserAccessExerciseType(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.addExerciseToSession(1L, 1L, null)).thenReturn(testLog);

        // Act & Assert
        mockMvc.perform(post("/exercises/sessions/1/logs")
                        .param("exerciseTypeId", "1"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpected(jsonPath("$.sessionId").value(1))
                .andExpect(jsonPath("$.exerciseTypeId").value(1));

        verify(exerciseService).doesUserOwnSession(TEST_USER_ID, 1L);
        verify(exerciseService).canUserAccessExerciseType(TEST_USER_ID, 1L);
        verify(exerciseService).addExerciseToSession(1L, 1L, null);
    }

    @Test
    void updateStrengthExercise_WithValidData_ShouldUpdateExercise() throws Exception {
        // Arrange
        when(exerciseService.canUserModifyExerciseLog(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.updateStrengthExercise(1L, 3, "[12, 10, 8]", "[50, 55, 60]", 90, "Good workout", 7, true))
                .thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/exercises/logs/1/strength")
                        .param("sets", "3")
                        .param("repsPerSet", "[12, 10, 8]")
                        .param("weightKg", "[50, 55, 60]")
                        .param("restSeconds", "90")
                        .param("notes", "Good workout")
                        .param("perceivedExertion", "7")
                        .param("completed", "true"))
                .andExpect(status().isOk());

        verify(exerciseService).canUserModifyExerciseLog(TEST_USER_ID, 1L);
        verify(exerciseService).updateStrengthExercise(1L, 3, "[12, 10, 8]", "[50, 55, 60]", 90, "Good workout", 7, true);
    }

    @Test
    void updateCardioExercise_WithValidData_ShouldUpdateExercise() throws Exception {
        // Arrange
        when(exerciseService.canUserModifyExerciseLog(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.updateCardioExercise(1L, 30, 5.0, 250, 150, 170, "Good pace", 6, true))
                .thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/exercises/logs/1/cardio")
                        .param("durationMinutes", "30")
                        .param("distanceKm", "5.0")
                        .param("caloriesBurned", "250")
                        .param("averageHeartRate", "150")
                        .param("maxHeartRate", "170")
                        .param("notes", "Good pace")
                        .param("perceivedExertion", "6")
                        .param("completed", "true"))
                .andExpect(status().isOk());

        verify(exerciseService).canUserModifyExerciseLog(TEST_USER_ID, 1L);
        verify(exerciseService).updateCardioExercise(1L, 30, 5.0, 250, 150, 170, "Good pace", 6, true);
    }

    @Test
    void updateExerciseCompletion_WithValidData_ShouldUpdateCompletion() throws Exception {
        // Arrange
        when(exerciseService.canUserModifyExerciseLog(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.updateExerciseCompletion(1L, true)).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/exercises/logs/1/completion")
                        .param("completed", "true"))
                .andExpect(status().isOk());

        verify(exerciseService).canUserModifyExerciseLog(TEST_USER_ID, 1L);
        verify(exerciseService).updateExerciseCompletion(1L, true);
    }

    @Test
    void removeExerciseFromSession_WithValidOwnership_ShouldRemoveExercise() throws Exception {
        // Arrange
        when(exerciseService.removeExerciseFromSession(1L, TEST_USER_ID)).thenReturn(true);

        // Act & Assert
        mockMvc.perform(delete("/exercises/logs/1"))
                .andExpect(status().isNoContent());

        verify(exerciseService).removeExerciseFromSession(1L, TEST_USER_ID);
    }

    // ======================
    // Statistics Tests
    // ======================

    @Test
    void getOverallStats_ShouldReturnUserStats() throws Exception {
        // Arrange
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalSessions", 10);
        stats.put("totalWorkoutMinutes", 600);
        stats.put("totalCalories", 5000);
        stats.put("customExerciseCount", 3);

        when(exerciseService.getUserOverallStats(TEST_USER_ID)).thenReturn(stats);

        // Act & Assert
        mockMvc.perform(get("/exercises/stats/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSessions").value(10))
                .andExpected(jsonPath("$.totalWorkoutMinutes").value(600))
                .andExpect(jsonPath("$.totalCalories").value(5000))
                .andExpected(jsonPath("$.customExerciseCount").value(3));

        verify(exerciseService).getUserOverallStats(TEST_USER_ID);
    }

    @Test
    void getSessionStats_WithDateRange_ShouldReturnStats() throws Exception {
        // Arrange
        Map<String, Object> stats = new HashMap<>();
        stats.put("session_count", 5);
        stats.put("total_minutes", 225);
        stats.put("total_calories", 1500);

        when(exerciseService.getWorkoutStats(eq(TEST_USER_ID), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(stats);

        LocalDateTime startDate = LocalDateTime.now().minusDays(7);
        LocalDateTime endDate = LocalDateTime.now();

        // Act & Assert
        mockMvc.perform(get("/exercises/stats/sessions")
                        .param("startDate", startDate.format(ISO_FORMATTER))
                        .param("endDate", endDate.format(ISO_FORMATTER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.session_count").value(5))
                .andExpected(jsonPath("$.total_minutes").value(225))
                .andExpected(jsonPath("$.total_calories").value(1500));

        verify(exerciseService).getWorkoutStats(eq(TEST_USER_ID), any(LocalDateTime.class), any(LocalDateTime.class));
    }

    @Test
    void getCompletedExercises_WithDateRange_ShouldReturnCompletedLogs() throws Exception {
        // Arrange
        List<ExerciseLog> completedLogs = Arrays.asList(testLog);
        when(exerciseService.getCompletedExerciseLogsInDateRange(eq(TEST_USER_ID), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(completedLogs);

        LocalDateTime startDate = LocalDateTime.now().minusDays(30);
        LocalDateTime endDate = LocalDateTime.now();

        // Act & Assert
        mockMvc.perform(get("/exercises/logs/completed")
                        .param("startDate", startDate.format(ISO_FORMATTER))
                        .param("endDate", endDate.format(ISO_FORMATTER)))
                .andExpect(status().isOk())
                .andExpected(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpected(jsonPath("$[0].completed").value(true));

        verify(exerciseService).getCompletedExerciseLogsInDateRange(eq(TEST_USER_ID), any(LocalDateTime.class), any(LocalDateTime.class));
    }

    @Test
    void getExerciseHistory_WithExerciseTypeFilter_ShouldReturnHistory() throws Exception {
        // Arrange
        List<ExerciseLog> history = Arrays.asList(testLog);
        when(exerciseService.canUserAccessExerciseType(TEST_USER_ID, 1L)).thenReturn(true);
        when(exerciseService.getUserExerciseHistory(TEST_USER_ID, 1L)).thenReturn(history);

        // Act & Assert
        mockMvc.perform(get("/exercises/logs/history")
                        .param("exerciseTypeId", "1"))
                .andExpected(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpected(jsonPath("$[0].exerciseTypeId").value(1));

        verify(exerciseService).canUserAccessExerciseType(TEST_USER_ID, 1L);
        verify(exerciseService).getUserExerciseHistory(TEST_USER_ID, 1L);
    }

    @Test
    void getExerciseHistory_WithSearchTerm_ShouldReturnMatchingLogs() throws Exception {
        // Arrange
        List<ExerciseLog> searchResults = Arrays.asList(testLog);
        when(exerciseService.searchExerciseLogsByNotes(TEST_USER_ID, "good")).thenReturn(searchResults);

        // Act & Assert
        mockMvc.perform(get("/exercises/logs/history")
                        .param("search", "good"))
                .andExpected(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpected(jsonPath("$[0].id").value(1));

        verify(exerciseService).searchExerciseLogsByNotes(TEST_USER_ID, "good");
    }
}