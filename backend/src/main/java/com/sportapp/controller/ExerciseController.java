package com.sportapp.controller;

import com.sportapp.entity.ExerciseLog;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.entity.ExerciseTemplate;
import com.sportapp.entity.ExerciseType;
import com.sportapp.service.ExerciseService;
import com.sportapp.service.ExerciseTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * REST controller for exercise-related operations
 * All endpoints require authentication and use user ID from security context
 */
@RestController
@RequestMapping("/exercises")
@Validated
public class ExerciseController {

    @Autowired
    private ExerciseService exerciseService;

    @Autowired
    private ExerciseTemplateService exerciseTemplateService;

    // Temporary user ID for testing - in real implementation this would come from JWT token
    private final Long TEST_USER_ID = 1L;

    // ======================
    // Exercise Types Endpoints
    // ======================

    /**
     * GET /exercises/types - Get all exercise types accessible to user
     */
    @GetMapping("/types")
    public ResponseEntity<List<ExerciseType>> getExerciseTypes(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String difficulty,
            @RequestParam(defaultValue = "false") boolean noEquipmentOnly,
            @RequestParam(defaultValue = "false") boolean customOnly) {

        List<ExerciseType> exerciseTypes;

        if (customOnly) {
            exerciseTypes = exerciseService.getCustomExerciseTypes(TEST_USER_ID);
        } else if (search != null && !search.trim().isEmpty()) {
            exerciseTypes = exerciseService.searchExerciseTypes(TEST_USER_ID, search.trim());
        } else if (category != null && !category.trim().isEmpty()) {
            exerciseTypes = exerciseService.getExerciseTypesByCategory(TEST_USER_ID, category);
        } else if (difficulty != null && !difficulty.trim().isEmpty()) {
            exerciseTypes = exerciseService.getExercisesByDifficulty(TEST_USER_ID, difficulty);
        } else if (noEquipmentOnly) {
            exerciseTypes = exerciseService.getNoEquipmentExercises(TEST_USER_ID);
        } else {
            exerciseTypes = exerciseService.getAccessibleExerciseTypes(TEST_USER_ID);
        }

        return ResponseEntity.ok(exerciseTypes);
    }

    /**
     * GET /exercises/types/predefined - Get predefined exercise types only
     */
    @GetMapping("/types/predefined")
    public ResponseEntity<List<ExerciseType>> getPredefinedExerciseTypes() {
        List<ExerciseType> exerciseTypes = exerciseService.getPredefinedExerciseTypes();
        return ResponseEntity.ok(exerciseTypes);
    }

    /**
     * GET /exercises/types/{id} - Get specific exercise type
     */
    @GetMapping("/types/{id}")
    public ResponseEntity<ExerciseType> getExerciseType(@PathVariable @Positive Long id) {
        if (!exerciseService.canUserAccessExerciseType(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        ExerciseType exerciseType = exerciseService.getById(id);
        return exerciseType != null ? ResponseEntity.ok(exerciseType) : ResponseEntity.notFound().build();
    }

    /**
     * POST /exercises/types - Create custom exercise type
     */
    @PostMapping("/types")
    public ResponseEntity<ExerciseType> createCustomExerciseType(@Valid @RequestBody ExerciseType exerciseType) {
        try {
            ExerciseType created = exerciseService.createCustomExerciseType(exerciseType, TEST_USER_ID);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * PUT /exercises/types/{id} - Update custom exercise type
     */
    @PutMapping("/types/{id}")
    public ResponseEntity<ExerciseType> updateCustomExerciseType(
            @PathVariable @Positive Long id,
            @Valid @RequestBody ExerciseType exerciseType) {

        exerciseType.setId(id);
        boolean updated = exerciseService.updateCustomExerciseType(exerciseType, TEST_USER_ID);

        if (updated) {
            return ResponseEntity.ok(exerciseType);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * DELETE /exercises/types/{id} - Delete custom exercise type
     */
    @DeleteMapping("/types/{id}")
    public ResponseEntity<Void> deleteCustomExerciseType(@PathVariable @Positive Long id) {
        boolean deleted = exerciseService.deleteCustomExerciseType(id, TEST_USER_ID);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    /**
     * GET /exercises/types/{id}/stats - Get statistics for specific exercise type
     */
    @GetMapping("/types/{id}/stats")
    public ResponseEntity<Map<String, Object>> getExerciseTypeStats(@PathVariable @Positive Long id) {
        if (!exerciseService.canUserAccessExerciseType(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        Map<String, Object> stats = exerciseService.getExerciseTypeStats(TEST_USER_ID, id);
        return stats != null ? ResponseEntity.ok(stats) : ResponseEntity.notFound().build();
    }

    // ======================
    // Exercise Sessions Endpoints
    // ======================

    /**
     * GET /exercises/sessions - Get exercise sessions for user
     */
    @GetMapping("/sessions")
    public ResponseEntity<List<ExerciseSession>> getSessions(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int limit) {

        List<ExerciseSession> sessions;

        if (search != null && !search.trim().isEmpty()) {
            sessions = exerciseService.searchSessions(TEST_USER_ID, search.trim());
        } else if (startDate != null && endDate != null) {
            sessions = exerciseService.getSessionsByDateRange(TEST_USER_ID, startDate, endDate);
        } else if (status != null && !status.trim().isEmpty()) {
            sessions = exerciseService.getSessionsByStatus(TEST_USER_ID, status);
        } else if (limit > 0) {
            sessions = exerciseService.getRecentSessions(TEST_USER_ID, limit);
        } else {
            sessions = exerciseService.getUserSessions(TEST_USER_ID);
        }

        return ResponseEntity.ok(sessions);
    }

    /**
     * GET /exercises/sessions/{id} - Get specific exercise session
     */
    @GetMapping("/sessions/{id}")
    public ResponseEntity<ExerciseSession> getSession(@PathVariable @Positive Long id) {
        if (!exerciseService.doesUserOwnSession(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        ExerciseSession session = exerciseService.getById(id);
        return session != null ? ResponseEntity.ok(session) : ResponseEntity.notFound().build();
    }

    /**
     * POST /exercises/sessions - Create exercise session
     */
    @PostMapping("/sessions")
    public ResponseEntity<ExerciseSession> createSession(@Valid @RequestBody ExerciseSession session) {
        try {
            session.setUserId(TEST_USER_ID);
            ExerciseSession created = exerciseService.createSession(session);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * PUT /exercises/sessions/{id} - Update exercise session
     */
    @PutMapping("/sessions/{id}")
    public ResponseEntity<ExerciseSession> updateSession(
            @PathVariable @Positive Long id,
            @Valid @RequestBody ExerciseSession session) {

        session.setId(id);
        boolean updated = exerciseService.updateSession(session, TEST_USER_ID);

        if (updated) {
            return ResponseEntity.ok(session);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * DELETE /exercises/sessions/{id} - Delete exercise session
     */
    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> deleteSession(@PathVariable @Positive Long id) {
        boolean deleted = exerciseService.deleteSession(id, TEST_USER_ID);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    /**
     * PUT /exercises/sessions/{id}/start - Start exercise session
     */
    @PutMapping("/sessions/{id}/start")
    public ResponseEntity<Void> startSession(@PathVariable @Positive Long id) {
        boolean started = exerciseService.startSession(id, TEST_USER_ID);
        return started ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    /**
     * PUT /exercises/sessions/{id}/complete - Complete exercise session
     */
    @PutMapping("/sessions/{id}/complete")
    public ResponseEntity<Void> completeSession(
            @PathVariable @Positive Long id,
            @RequestParam @Positive Integer durationMinutes,
            @RequestParam(defaultValue = "0") Integer caloriesBurned) {

        boolean completed = exerciseService.completeSession(id, TEST_USER_ID, durationMinutes, caloriesBurned);
        return completed ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    /**
     * GET /exercises/sessions/active - Get active session for user
     */
    @GetMapping("/sessions/active")
    public ResponseEntity<ExerciseSession> getActiveSession() {
        ExerciseSession activeSession = exerciseService.getActiveSession(TEST_USER_ID);
        return activeSession != null ? ResponseEntity.ok(activeSession) : ResponseEntity.notFound().build();
    }

    /**
     * GET /exercises/sessions/conflicts - Check for session conflicts
     */
    @GetMapping("/sessions/conflicts")
    public ResponseEntity<List<ExerciseSession>> getConflictingSessions(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
            @RequestParam(required = false) Long excludeSessionId) {

        List<ExerciseSession> conflicts = exerciseService.getConflictingSessions(
                TEST_USER_ID, startTime, endTime, excludeSessionId);
        return ResponseEntity.ok(conflicts);
    }

    // ======================
    // Exercise Logs Endpoints
    // ======================

    /**
     * GET /exercises/sessions/{sessionId}/logs - Get exercise logs for session
     */
    @GetMapping("/sessions/{sessionId}/logs")
    public ResponseEntity<List<ExerciseLog>> getSessionExercises(@PathVariable @Positive Long sessionId) {
        if (!exerciseService.doesUserOwnSession(TEST_USER_ID, sessionId)) {
            return ResponseEntity.notFound().build();
        }

        List<ExerciseLog> logs = exerciseService.getSessionExercises(sessionId);
        return ResponseEntity.ok(logs);
    }

    /**
     * POST /exercises/sessions/{sessionId}/logs - Add exercise to session
     */
    @PostMapping("/sessions/{sessionId}/logs")
    public ResponseEntity<ExerciseLog> addExerciseToSession(
            @PathVariable @Positive Long sessionId,
            @RequestParam @NotNull @Positive Long exerciseTypeId,
            @RequestParam(required = false) Integer orderInSession) {

        if (!exerciseService.doesUserOwnSession(TEST_USER_ID, sessionId)) {
            return ResponseEntity.notFound().build();
        }

        if (!exerciseService.canUserAccessExerciseType(TEST_USER_ID, exerciseTypeId)) {
            return ResponseEntity.badRequest().build();
        }

        try {
            ExerciseLog log = exerciseService.addExerciseToSession(sessionId, exerciseTypeId, orderInSession);
            return ResponseEntity.status(HttpStatus.CREATED).body(log);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * PUT /exercises/logs/{id}/strength - Update strength exercise log
     */
    @PutMapping("/logs/{id}/strength")
    public ResponseEntity<Void> updateStrengthExercise(
            @PathVariable @Positive Long id,
            @RequestParam(required = false) Integer sets,
            @RequestParam(required = false) String repsPerSet,
            @RequestParam(required = false) String weightKg,
            @RequestParam(required = false) Integer restSeconds,
            @RequestParam(required = false) String notes,
            @RequestParam(required = false) Integer perceivedExertion,
            @RequestParam(defaultValue = "false") Boolean completed) {

        if (!exerciseService.canUserModifyExerciseLog(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        boolean updated = exerciseService.updateStrengthExercise(id, sets, repsPerSet, weightKg,
                restSeconds, notes, perceivedExertion, completed);

        return updated ? ResponseEntity.ok().build() : ResponseEntity.badRequest().build();
    }

    /**
     * PUT /exercises/logs/{id}/cardio - Update cardio exercise log
     */
    @PutMapping("/logs/{id}/cardio")
    public ResponseEntity<Void> updateCardioExercise(
            @PathVariable @Positive Long id,
            @RequestParam(required = false) Integer durationMinutes,
            @RequestParam(required = false) Double distanceKm,
            @RequestParam(required = false) Integer caloriesBurned,
            @RequestParam(required = false) Integer averageHeartRate,
            @RequestParam(required = false) Integer maxHeartRate,
            @RequestParam(required = false) String notes,
            @RequestParam(required = false) Integer perceivedExertion,
            @RequestParam(defaultValue = "false") Boolean completed) {

        if (!exerciseService.canUserModifyExerciseLog(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        boolean updated = exerciseService.updateCardioExercise(id, durationMinutes, distanceKm, caloriesBurned,
                averageHeartRate, maxHeartRate, notes, perceivedExertion, completed);

        return updated ? ResponseEntity.ok().build() : ResponseEntity.badRequest().build();
    }

    /**
     * PUT /exercises/logs/{id}/completion - Mark exercise as completed/incomplete
     */
    @PutMapping("/logs/{id}/completion")
    public ResponseEntity<Void> updateExerciseCompletion(
            @PathVariable @Positive Long id,
            @RequestParam Boolean completed) {

        if (!exerciseService.canUserModifyExerciseLog(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        boolean updated = exerciseService.updateExerciseCompletion(id, completed);
        return updated ? ResponseEntity.ok().build() : ResponseEntity.badRequest().build();
    }

    /**
     * DELETE /exercises/logs/{id} - Remove exercise from session
     */
    @DeleteMapping("/logs/{id}")
    public ResponseEntity<Void> removeExerciseFromSession(@PathVariable @Positive Long id) {
        boolean deleted = exerciseService.removeExerciseFromSession(id, TEST_USER_ID);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    /**
     * PUT /exercises/logs/{id}/order - Reorder exercise in session
     */
    @PutMapping("/logs/{id}/order")
    public ResponseEntity<Void> reorderExercise(
            @PathVariable @Positive Long id,
            @RequestParam @NotNull @Positive Long sessionId,
            @RequestParam @NotNull @Positive Integer newOrder) {

        boolean reordered = exerciseService.reorderExercise(id, sessionId, newOrder, TEST_USER_ID);
        return reordered ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    /**
     * GET /exercises/logs/history - Get exercise history for user
     */
    @GetMapping("/logs/history")
    public ResponseEntity<List<ExerciseLog>> getExerciseHistory(
            @RequestParam(required = false) Long exerciseTypeId,
            @RequestParam(defaultValue = "50") int limit,
            @RequestParam(required = false) String search) {

        List<ExerciseLog> logs;

        if (search != null && !search.trim().isEmpty()) {
            logs = exerciseService.searchExerciseLogsByNotes(TEST_USER_ID, search.trim());
        } else if (exerciseTypeId != null) {
            if (!exerciseService.canUserAccessExerciseType(TEST_USER_ID, exerciseTypeId)) {
                return ResponseEntity.badRequest().build();
            }
            logs = exerciseService.getUserExerciseHistory(TEST_USER_ID, exerciseTypeId);
        } else {
            logs = exerciseService.getRecentExerciseLogs(TEST_USER_ID, limit);
        }

        return ResponseEntity.ok(logs);
    }

    // ======================
    // Statistics Endpoints
    // ======================

    /**
     * GET /exercises/stats/overview - Get overall user statistics
     */
    @GetMapping("/stats/overview")
    public ResponseEntity<Map<String, Object>> getOverallStats() {
        Map<String, Object> stats = exerciseService.getUserOverallStats(TEST_USER_ID);
        return ResponseEntity.ok(stats);
    }

    /**
     * GET /exercises/stats/sessions - Get session statistics for date range
     */
    @GetMapping("/stats/sessions")
    public ResponseEntity<Map<String, Object>> getSessionStats(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        // Default to current month if no dates provided
        if (startDate == null) {
            startDate = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        }
        if (endDate == null) {
            endDate = LocalDateTime.now();
        }

        Map<String, Object> stats = exerciseService.getWorkoutStats(TEST_USER_ID, startDate, endDate);
        return ResponseEntity.ok(stats);
    }

    /**
     * GET /exercises/logs/completed - Get completed exercises in date range
     */
    @GetMapping("/logs/completed")
    public ResponseEntity<List<ExerciseLog>> getCompletedExercises(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        // Default to current month if no dates provided
        if (startDate == null) {
            startDate = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        }
        if (endDate == null) {
            endDate = LocalDateTime.now();
        }

        List<ExerciseLog> logs = exerciseService.getCompletedExerciseLogsInDateRange(TEST_USER_ID, startDate, endDate);
        return ResponseEntity.ok(logs);
    }

    // ======================
    // Exercise Templates Endpoints
    // ======================

    /**
     * GET /exercises/templates - Get all templates accessible to user
     */
    @GetMapping("/templates")
    public ResponseEntity<List<ExerciseTemplate>> getTemplates(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) Integer minDuration,
            @RequestParam(required = false) Integer maxDuration,
            @RequestParam(defaultValue = "false") boolean ownOnly,
            @RequestParam(defaultValue = "false") boolean publicOnly,
            @RequestParam(defaultValue = "0") int limit) {

        List<ExerciseTemplate> templates;

        if (ownOnly) {
            templates = exerciseTemplateService.getUserTemplates(TEST_USER_ID);
        } else if (publicOnly) {
            templates = exerciseTemplateService.getPublicTemplates();
        } else if (search != null && !search.trim().isEmpty()) {
            templates = exerciseTemplateService.searchTemplates(TEST_USER_ID, search.trim());
        } else if (category != null && !category.trim().isEmpty()) {
            templates = exerciseTemplateService.getTemplatesByCategory(TEST_USER_ID, category);
        } else if (difficulty != null && !difficulty.trim().isEmpty()) {
            templates = exerciseTemplateService.getTemplatesByDifficulty(TEST_USER_ID, difficulty);
        } else if (tag != null && !tag.trim().isEmpty()) {
            templates = exerciseTemplateService.getTemplatesByTag(TEST_USER_ID, tag);
        } else if (minDuration != null && maxDuration != null) {
            templates = exerciseTemplateService.getTemplatesByDuration(TEST_USER_ID, minDuration, maxDuration);
        } else if (limit > 0) {
            templates = exerciseTemplateService.getRecentlyUsedTemplates(TEST_USER_ID, limit);
        } else {
            templates = exerciseTemplateService.getAccessibleTemplates(TEST_USER_ID);
        }

        return ResponseEntity.ok(templates);
    }

    /**
     * GET /exercises/templates/popular - Get popular public templates
     */
    @GetMapping("/templates/popular")
    public ResponseEntity<List<ExerciseTemplate>> getPopularTemplates(
            @RequestParam(defaultValue = "10") int limit) {
        List<ExerciseTemplate> templates = exerciseTemplateService.getPopularTemplates(limit);
        return ResponseEntity.ok(templates);
    }

    /**
     * GET /exercises/templates/{id} - Get specific template
     */
    @GetMapping("/templates/{id}")
    public ResponseEntity<ExerciseTemplate> getTemplate(@PathVariable @Positive Long id) {
        ExerciseTemplate template = exerciseTemplateService.getTemplateById(id, TEST_USER_ID);
        return template != null ? ResponseEntity.ok(template) : ResponseEntity.notFound().build();
    }

    /**
     * POST /exercises/templates - Create new template
     */
    @PostMapping("/templates")
    public ResponseEntity<ExerciseTemplate> createTemplate(@Valid @RequestBody ExerciseTemplate template) {
        try {
            if (!exerciseTemplateService.isValidTemplate(template)) {
                return ResponseEntity.badRequest().build();
            }
            ExerciseTemplate created = exerciseTemplateService.createTemplate(template, TEST_USER_ID);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * PUT /exercises/templates/{id} - Update template
     */
    @PutMapping("/templates/{id}")
    public ResponseEntity<ExerciseTemplate> updateTemplate(
            @PathVariable @Positive Long id,
            @Valid @RequestBody ExerciseTemplate template) {

        template.setId(id);
        if (!exerciseTemplateService.isValidTemplate(template)) {
            return ResponseEntity.badRequest().build();
        }

        boolean updated = exerciseTemplateService.updateTemplate(template, TEST_USER_ID);
        return updated ? ResponseEntity.ok(template) : ResponseEntity.notFound().build();
    }

    /**
     * DELETE /exercises/templates/{id} - Delete template
     */
    @DeleteMapping("/templates/{id}")
    public ResponseEntity<Void> deleteTemplate(@PathVariable @Positive Long id) {
        boolean deleted = exerciseTemplateService.deleteTemplate(id, TEST_USER_ID);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    /**
     * POST /exercises/templates/{id}/duplicate - Duplicate template
     */
    @PostMapping("/templates/{id}/duplicate")
    public ResponseEntity<ExerciseTemplate> duplicateTemplate(
            @PathVariable @Positive Long id,
            @RequestParam(required = false) String newName) {
        try {
            ExerciseTemplate duplicate = exerciseTemplateService.duplicateTemplate(id, TEST_USER_ID, newName);
            return ResponseEntity.status(HttpStatus.CREATED).body(duplicate);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * POST /exercises/templates/{id}/create-session - Create session from template
     */
    @PostMapping("/templates/{id}/create-session")
    public ResponseEntity<ExerciseSession> createSessionFromTemplate(
            @PathVariable @Positive Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime sessionDate,
            @RequestParam(required = false) String sessionName,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String notes) {
        try {
            ExerciseSession session = exerciseTemplateService.createSessionFromTemplate(
                    id, TEST_USER_ID, sessionDate, sessionName, location, notes);
            return ResponseEntity.status(HttpStatus.CREATED).body(session);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * PUT /exercises/templates/{id}/share - Share template (make public)
     */
    @PutMapping("/templates/{id}/share")
    public ResponseEntity<Void> shareTemplate(@PathVariable @Positive Long id) {
        boolean shared = exerciseTemplateService.shareTemplate(id, TEST_USER_ID);
        return shared ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    /**
     * PUT /exercises/templates/{id}/unshare - Unshare template (make private)
     */
    @PutMapping("/templates/{id}/unshare")
    public ResponseEntity<Void> unshareTemplate(@PathVariable @Positive Long id) {
        boolean unshared = exerciseTemplateService.unshareTemplate(id, TEST_USER_ID);
        return unshared ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    /**
     * GET /exercises/templates/stats - Get template statistics
     */
    @GetMapping("/templates/stats")
    public ResponseEntity<Map<String, Object>> getTemplateStats() {
        Map<String, Object> stats = exerciseTemplateService.getTemplateStats(TEST_USER_ID);
        return ResponseEntity.ok(stats);
    }
}