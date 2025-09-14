package com.sportapp.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.sportapp.entity.ExerciseLog;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.entity.ExerciseType;
import com.sportapp.mapper.ExerciseLogMapper;
import com.sportapp.mapper.ExerciseSessionMapper;
import com.sportapp.mapper.ExerciseTypeMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Service class for exercise-related operations
 */
@Service
@Transactional
public class ExerciseService extends ServiceImpl<ExerciseTypeMapper, ExerciseType> {

    @Autowired
    private ExerciseTypeMapper exerciseTypeMapper;

    @Autowired
    private ExerciseSessionMapper exerciseSessionMapper;

    @Autowired
    private ExerciseLogMapper exerciseLogMapper;

    // ======================
    // Exercise Type Operations
    // ======================

    /**
     * Get all exercise types accessible to a user (predefined + their custom ones)
     */
    public List<ExerciseType> getAccessibleExerciseTypes(Long userId) {
        return exerciseTypeMapper.findAccessibleByUserId(userId);
    }

    /**
     * Get exercise types by category for a user
     */
    public List<ExerciseType> getExerciseTypesByCategory(Long userId, String category) {
        return exerciseTypeMapper.selectList(new QueryWrapper<ExerciseType>()
                .eq("category", category)
                .and(wrapper -> wrapper.eq("is_custom", false).or().eq("created_by", userId))
                .eq("deleted", 0)
                .orderByAsc("name"));
    }

    /**
     * Search exercise types by name or description
     */
    public List<ExerciseType> searchExerciseTypes(Long userId, String searchTerm) {
        return exerciseTypeMapper.searchAccessibleByUserIdAndTerm(userId, "%" + searchTerm + "%");
    }

    /**
     * Get predefined exercise types only
     */
    public List<ExerciseType> getPredefinedExerciseTypes() {
        return exerciseTypeMapper.findPredefined();
    }

    /**
     * Get custom exercise types created by user
     */
    public List<ExerciseType> getCustomExerciseTypes(Long userId) {
        return exerciseTypeMapper.findCustomByUserId(userId);
    }

    /**
     * Create custom exercise type
     */
    public ExerciseType createCustomExerciseType(ExerciseType exerciseType, Long userId) {
        exerciseType.setIsCustom(true);
        exerciseType.setCreatedBy(userId);
        exerciseTypeMapper.insert(exerciseType);
        return exerciseType;
    }

    /**
     * Update custom exercise type (only if created by user)
     */
    public boolean updateCustomExerciseType(ExerciseType exerciseType, Long userId) {
        ExerciseType existing = exerciseTypeMapper.selectById(exerciseType.getId());
        if (existing == null || !existing.getIsCustom() || !existing.getCreatedBy().equals(userId)) {
            return false;
        }
        exerciseTypeMapper.updateById(exerciseType);
        return true;
    }

    /**
     * Delete custom exercise type (only if created by user)
     */
    public boolean deleteCustomExerciseType(Long exerciseTypeId, Long userId) {
        ExerciseType existing = exerciseTypeMapper.selectById(exerciseTypeId);
        if (existing == null || !existing.getIsCustom() || !existing.getCreatedBy().equals(userId)) {
            return false;
        }
        exerciseTypeMapper.deleteById(exerciseTypeId);
        return true;
    }

    /**
     * Get exercise types with no equipment needed
     */
    public List<ExerciseType> getNoEquipmentExercises(Long userId) {
        return exerciseTypeMapper.findNoEquipmentByUserId(userId);
    }

    /**
     * Get exercise types by difficulty level
     */
    public List<ExerciseType> getExercisesByDifficulty(Long userId, String difficultyLevel) {
        return exerciseTypeMapper.findByDifficultyLevel(userId, difficultyLevel);
    }

    // ======================
    // Exercise Session Operations
    // ======================

    /**
     * Get all sessions for a user
     */
    public List<ExerciseSession> getUserSessions(Long userId) {
        return exerciseSessionMapper.findByUserId(userId);
    }

    /**
     * Get sessions by status
     */
    public List<ExerciseSession> getSessionsByStatus(Long userId, String status) {
        return exerciseSessionMapper.findByUserIdAndStatus(userId, status);
    }

    /**
     * Get sessions within date range
     */
    public List<ExerciseSession> getSessionsByDateRange(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        return exerciseSessionMapper.findByUserIdAndDateRange(userId, startDate, endDate);
    }

    /**
     * Get recent sessions
     */
    public List<ExerciseSession> getRecentSessions(Long userId, int limit) {
        return exerciseSessionMapper.findRecentByUserId(userId, limit);
    }

    /**
     * Create exercise session
     */
    public ExerciseSession createSession(ExerciseSession session) {
        exerciseSessionMapper.insert(session);
        return session;
    }

    /**
     * Update exercise session (only if belongs to user)
     */
    public boolean updateSession(ExerciseSession session, Long userId) {
        ExerciseSession existing = exerciseSessionMapper.selectById(session.getId());
        if (existing == null || !existing.getUserId().equals(userId)) {
            return false;
        }
        exerciseSessionMapper.updateById(session);
        return true;
    }

    /**
     * Delete exercise session (only if belongs to user)
     */
    public boolean deleteSession(Long sessionId, Long userId) {
        ExerciseSession existing = exerciseSessionMapper.selectById(sessionId);
        if (existing == null || !existing.getUserId().equals(userId)) {
            return false;
        }
        exerciseSessionMapper.deleteById(sessionId);
        return true;
    }

    /**
     * Start session (mark as in progress)
     */
    public boolean startSession(Long sessionId, Long userId) {
        return exerciseSessionMapper.updateSessionStatus(sessionId, userId, "in_progress") > 0;
    }

    /**
     * Complete session with duration and calories
     */
    public boolean completeSession(Long sessionId, Long userId, Integer durationMinutes, Integer caloriesBurned) {
        return exerciseSessionMapper.updateSessionCompletion(sessionId, userId, durationMinutes, caloriesBurned, "completed") > 0;
    }

    /**
     * Get active session for user
     */
    public ExerciseSession getActiveSession(Long userId) {
        return exerciseSessionMapper.findActiveSessionByUserId(userId);
    }

    /**
     * Get workout statistics for user
     */
    public Map<String, Object> getWorkoutStats(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        return exerciseSessionMapper.getWorkoutStatsByUserIdAndDateRange(userId, startDate, endDate);
    }

    /**
     * Check for session conflicts
     */
    public List<ExerciseSession> getConflictingSessions(Long userId, LocalDateTime startTime, LocalDateTime endTime, Long excludeSessionId) {
        return exerciseSessionMapper.findConflictingSessions(userId, startTime, endTime, excludeSessionId != null ? excludeSessionId : 0L);
    }

    /**
     * Search sessions by name or notes
     */
    public List<ExerciseSession> searchSessions(Long userId, String searchTerm) {
        return exerciseSessionMapper.searchByUserIdAndTerm(userId, "%" + searchTerm + "%");
    }

    // ======================
    // Exercise Log Operations
    // ======================

    /**
     * Get exercise logs for a session
     */
    public List<ExerciseLog> getSessionExercises(Long sessionId) {
        return exerciseLogMapper.findBySessionId(sessionId);
    }

    /**
     * Get exercise logs by exercise type for a user
     */
    public List<ExerciseLog> getUserExerciseHistory(Long userId, Long exerciseTypeId) {
        return exerciseLogMapper.findByUserIdAndExerciseTypeId(userId, exerciseTypeId);
    }

    /**
     * Get recent exercise logs for user
     */
    public List<ExerciseLog> getRecentExerciseLogs(Long userId, int limit) {
        return exerciseLogMapper.findRecentByUserId(userId, limit);
    }

    /**
     * Add exercise to session
     */
    public ExerciseLog addExerciseToSession(Long sessionId, Long exerciseTypeId, Integer orderInSession) {
        // Verify session exists and get user
        ExerciseSession session = exerciseSessionMapper.selectById(sessionId);
        if (session == null) {
            throw new IllegalArgumentException("Session not found");
        }

        // If order not specified, append to end
        if (orderInSession == null) {
            int currentCount = exerciseLogMapper.countBySessionId(sessionId);
            orderInSession = currentCount + 1;
        }

        ExerciseLog log = new ExerciseLog();
        log.setSessionId(sessionId);
        log.setExerciseTypeId(exerciseTypeId);
        log.setOrderInSession(orderInSession);
        log.setCompleted(false);

        exerciseLogMapper.insert(log);
        return log;
    }

    /**
     * Update strength exercise log
     */
    public boolean updateStrengthExercise(Long logId, Integer sets, String repsPerSet, String weightKg,
                                        Integer restSeconds, String notes, Integer perceivedExertion, Boolean completed) {
        return exerciseLogMapper.updateStrengthExerciseLog(logId, sets, repsPerSet, weightKg,
                restSeconds, notes, perceivedExertion, completed) > 0;
    }

    /**
     * Update cardio exercise log
     */
    public boolean updateCardioExercise(Long logId, Integer durationMinutes, Double distanceKm,
                                      Integer caloriesBurned, Integer averageHeartRate, Integer maxHeartRate,
                                      String notes, Integer perceivedExertion, Boolean completed) {
        return exerciseLogMapper.updateCardioExerciseLog(logId, durationMinutes, distanceKm, caloriesBurned,
                averageHeartRate, maxHeartRate, notes, perceivedExertion, completed) > 0;
    }

    /**
     * Mark exercise as completed/incomplete
     */
    public boolean updateExerciseCompletion(Long logId, Boolean completed) {
        return exerciseLogMapper.updateCompletionStatus(logId, completed) > 0;
    }

    /**
     * Remove exercise from session
     */
    public boolean removeExerciseFromSession(Long logId, Long userId) {
        // Verify the exercise belongs to user's session
        ExerciseLog log = exerciseLogMapper.selectById(logId);
        if (log == null) {
            return false;
        }

        ExerciseSession session = exerciseSessionMapper.selectById(log.getSessionId());
        if (session == null || !session.getUserId().equals(userId)) {
            return false;
        }

        exerciseLogMapper.deleteById(logId);
        return true;
    }

    /**
     * Reorder exercises in session
     */
    public boolean reorderExercise(Long logId, Long sessionId, Integer newOrder, Long userId) {
        // Verify session belongs to user
        ExerciseSession session = exerciseSessionMapper.selectById(sessionId);
        if (session == null || !session.getUserId().equals(userId)) {
            return false;
        }

        return exerciseLogMapper.updateExerciseOrder(logId, sessionId, newOrder) > 0;
    }

    /**
     * Get strength exercise statistics
     */
    public Map<String, Object> getStrengthExerciseStats(Long userId, Long exerciseTypeId) {
        return exerciseLogMapper.getStrengthExerciseStats(userId, exerciseTypeId);
    }

    /**
     * Get cardio exercise statistics
     */
    public Map<String, Object> getCardioExerciseStats(Long userId, Long exerciseTypeId) {
        return exerciseLogMapper.getCardioExerciseStats(userId, exerciseTypeId);
    }

    /**
     * Search exercise logs by notes
     */
    public List<ExerciseLog> searchExerciseLogsByNotes(Long userId, String searchTerm) {
        return exerciseLogMapper.searchByUserIdAndNotes(userId, "%" + searchTerm + "%");
    }

    /**
     * Get completed exercise logs in date range
     */
    public List<ExerciseLog> getCompletedExerciseLogsInDateRange(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        return exerciseLogMapper.findCompletedByUserIdAndDateRange(userId, startDate, endDate);
    }

    // ======================
    // Statistics and Analytics
    // ======================

    /**
     * Get overall user statistics
     */
    public Map<String, Object> getUserOverallStats(Long userId) {
        int totalSessions = exerciseSessionMapper.countByUserIdAndStatus(userId, "completed");
        int totalWorkoutMinutes = exerciseSessionMapper.getTotalWorkoutMinutesByUserId(userId);
        int totalCalories = exerciseSessionMapper.getTotalCaloriesBurnedByUserId(userId);
        int customExerciseCount = exerciseTypeMapper.countCustomByUserId(userId);

        return Map.of(
                "totalSessions", totalSessions,
                "totalWorkoutMinutes", totalWorkoutMinutes,
                "totalCalories", totalCalories,
                "customExerciseCount", customExerciseCount
        );
    }

    /**
     * Get exercise type statistics for user
     */
    public Map<String, Object> getExerciseTypeStats(Long userId, Long exerciseTypeId) {
        ExerciseType exerciseType = exerciseTypeMapper.selectById(exerciseTypeId);
        if (exerciseType == null) {
            return null;
        }

        Map<String, Object> stats;
        if ("strength".equalsIgnoreCase(exerciseType.getCategory()) || "sports".equalsIgnoreCase(exerciseType.getCategory())) {
            stats = getStrengthExerciseStats(userId, exerciseTypeId);
        } else {
            stats = getCardioExerciseStats(userId, exerciseTypeId);
        }

        Integer maxPerceivedExertion = exerciseLogMapper.getMaxPerceivedExertion(userId, exerciseTypeId);
        stats.put("maxPerceivedExertion", maxPerceivedExertion);

        return stats;
    }

    // ======================
    // Validation Methods
    // ======================

    /**
     * Validate if user can access exercise type
     */
    public boolean canUserAccessExerciseType(Long userId, Long exerciseTypeId) {
        ExerciseType exerciseType = exerciseTypeMapper.selectById(exerciseTypeId);
        return exerciseType != null &&
               (!exerciseType.getIsCustom() || exerciseType.getCreatedBy().equals(userId));
    }

    /**
     * Validate if user owns session
     */
    public boolean doesUserOwnSession(Long userId, Long sessionId) {
        ExerciseSession session = exerciseSessionMapper.selectById(sessionId);
        return session != null && session.getUserId().equals(userId);
    }

    /**
     * Validate if user can modify exercise log
     */
    public boolean canUserModifyExerciseLog(Long userId, Long logId) {
        ExerciseLog log = exerciseLogMapper.selectById(logId);
        if (log == null) {
            return false;
        }

        ExerciseSession session = exerciseSessionMapper.selectById(log.getSessionId());
        return session != null && session.getUserId().equals(userId);
    }
}