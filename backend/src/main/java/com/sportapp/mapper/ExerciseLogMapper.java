package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.ExerciseLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Mapper interface for ExerciseLog entity
 */
@Mapper
public interface ExerciseLogMapper extends BaseMapper<ExerciseLog> {

    /**
     * Find exercise logs by session ID
     */
    @Select("SELECT * FROM exercise_logs WHERE session_id = #{sessionId} AND deleted = 0 ORDER BY order_in_session")
    List<ExerciseLog> findBySessionId(@Param("sessionId") Long sessionId);

    /**
     * Find exercise logs by exercise type
     */
    @Select("SELECT el.* FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE el.exercise_type_id = #{exerciseTypeId} " +
            "AND es.user_id = #{userId} " +
            "AND el.deleted = 0 " +
            "ORDER BY es.session_date DESC, el.order_in_session")
    List<ExerciseLog> findByUserIdAndExerciseTypeId(@Param("userId") Long userId, @Param("exerciseTypeId") Long exerciseTypeId);

    /**
     * Find recent exercise logs for a user (across all sessions)
     */
    @Select("SELECT el.* FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE es.user_id = #{userId} " +
            "AND el.deleted = 0 " +
            "AND es.deleted = 0 " +
            "ORDER BY es.session_date DESC, el.order_in_session " +
            "LIMIT #{limit}")
    List<ExerciseLog> findRecentByUserId(@Param("userId") Long userId, @Param("limit") int limit);

    /**
     * Find completed exercise logs by user within date range
     */
    @Select("SELECT el.* FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE es.user_id = #{userId} " +
            "AND el.completed = 1 " +
            "AND es.session_date >= #{startDate} AND es.session_date <= #{endDate} " +
            "AND el.deleted = 0 AND es.deleted = 0 " +
            "ORDER BY es.session_date DESC, el.order_in_session")
    List<ExerciseLog> findCompletedByUserIdAndDateRange(@Param("userId") Long userId,
                                                        @Param("startDate") LocalDateTime startDate,
                                                        @Param("endDate") LocalDateTime endDate);

    /**
     * Count exercise logs by session
     */
    @Select("SELECT COUNT(*) FROM exercise_logs WHERE session_id = #{sessionId} AND deleted = 0")
    int countBySessionId(@Param("sessionId") Long sessionId);

    /**
     * Count completed exercise logs by session
     */
    @Select("SELECT COUNT(*) FROM exercise_logs WHERE session_id = #{sessionId} AND completed = 1 AND deleted = 0")
    int countCompletedBySessionId(@Param("sessionId") Long sessionId);

    /**
     * Find exercise logs with personal records (max weight, max reps, etc.)
     */
    @Select("SELECT el.* FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE es.user_id = #{userId} " +
            "AND el.exercise_type_id = #{exerciseTypeId} " +
            "AND el.completed = 1 " +
            "AND el.sets IS NOT NULL " +
            "AND el.deleted = 0 AND es.deleted = 0 " +
            "ORDER BY es.session_date DESC")
    List<ExerciseLog> findStrengthLogsByUserIdAndExerciseTypeId(@Param("userId") Long userId, @Param("exerciseTypeId") Long exerciseTypeId);

    /**
     * Find cardio logs by user and exercise type
     */
    @Select("SELECT el.* FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE es.user_id = #{userId} " +
            "AND el.exercise_type_id = #{exerciseTypeId} " +
            "AND el.completed = 1 " +
            "AND el.duration_minutes IS NOT NULL " +
            "AND el.deleted = 0 AND es.deleted = 0 " +
            "ORDER BY es.session_date DESC")
    List<ExerciseLog> findCardioLogsByUserIdAndExerciseTypeId(@Param("userId") Long userId, @Param("exerciseTypeId") Long exerciseTypeId);

    /**
     * Update exercise log completion status
     */
    @Update("UPDATE exercise_logs SET completed = #{completed}, updated_at = datetime('now') " +
            "WHERE id = #{logId}")
    int updateCompletionStatus(@Param("logId") Long logId, @Param("completed") Boolean completed);

    /**
     * Update exercise log with performance data
     */
    @Update("UPDATE exercise_logs SET sets = #{sets}, reps_per_set = #{repsPerSet}, " +
            "weight_kg = #{weightKg}, rest_seconds = #{restSeconds}, " +
            "notes = #{notes}, perceived_exertion = #{perceivedExertion}, " +
            "completed = #{completed}, updated_at = datetime('now') " +
            "WHERE id = #{logId}")
    int updateStrengthExerciseLog(@Param("logId") Long logId,
                                 @Param("sets") Integer sets,
                                 @Param("repsPerSet") String repsPerSet,
                                 @Param("weightKg") String weightKg,
                                 @Param("restSeconds") Integer restSeconds,
                                 @Param("notes") String notes,
                                 @Param("perceivedExertion") Integer perceivedExertion,
                                 @Param("completed") Boolean completed);

    /**
     * Update cardio exercise log
     */
    @Update("UPDATE exercise_logs SET duration_minutes = #{durationMinutes}, " +
            "distance_km = #{distanceKm}, calories_burned = #{caloriesBurned}, " +
            "average_heart_rate = #{averageHeartRate}, max_heart_rate = #{maxHeartRate}, " +
            "notes = #{notes}, perceived_exertion = #{perceivedExertion}, " +
            "completed = #{completed}, updated_at = datetime('now') " +
            "WHERE id = #{logId}")
    int updateCardioExerciseLog(@Param("logId") Long logId,
                               @Param("durationMinutes") Integer durationMinutes,
                               @Param("distanceKm") Double distanceKm,
                               @Param("caloriesBurned") Integer caloriesBurned,
                               @Param("averageHeartRate") Integer averageHeartRate,
                               @Param("maxHeartRate") Integer maxHeartRate,
                               @Param("notes") String notes,
                               @Param("perceivedExertion") Integer perceivedExertion,
                               @Param("completed") Boolean completed);

    /**
     * Get total volume (sets * reps * weight) for strength exercises
     */
    @Select("SELECT " +
            "COUNT(*) as total_sessions, " +
            "SUM(sets) as total_sets " +
            "FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE es.user_id = #{userId} " +
            "AND el.exercise_type_id = #{exerciseTypeId} " +
            "AND el.completed = 1 " +
            "AND el.sets IS NOT NULL " +
            "AND el.deleted = 0 AND es.deleted = 0")
    java.util.Map<String, Object> getStrengthExerciseStats(@Param("userId") Long userId, @Param("exerciseTypeId") Long exerciseTypeId);

    /**
     * Get cardio exercise statistics
     */
    @Select("SELECT " +
            "COUNT(*) as total_sessions, " +
            "COALESCE(SUM(duration_minutes), 0) as total_duration, " +
            "COALESCE(SUM(distance_km), 0) as total_distance, " +
            "COALESCE(SUM(calories_burned), 0) as total_calories, " +
            "COALESCE(AVG(average_heart_rate), 0) as avg_heart_rate, " +
            "COALESCE(MAX(max_heart_rate), 0) as peak_heart_rate " +
            "FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE es.user_id = #{userId} " +
            "AND el.exercise_type_id = #{exerciseTypeId} " +
            "AND el.completed = 1 " +
            "AND el.duration_minutes IS NOT NULL " +
            "AND el.deleted = 0 AND es.deleted = 0")
    java.util.Map<String, Object> getCardioExerciseStats(@Param("userId") Long userId, @Param("exerciseTypeId") Long exerciseTypeId);

    /**
     * Find exercise logs with notes containing search term
     */
    @Select("SELECT el.* FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE es.user_id = #{userId} " +
            "AND LOWER(el.notes) LIKE LOWER(#{searchTerm}) " +
            "AND el.deleted = 0 AND es.deleted = 0 " +
            "ORDER BY es.session_date DESC, el.order_in_session")
    List<ExerciseLog> searchByUserIdAndNotes(@Param("userId") Long userId, @Param("searchTerm") String searchTerm);

    /**
     * Get highest perceived exertion for a user and exercise type
     */
    @Select("SELECT MAX(perceived_exertion) FROM exercise_logs el " +
            "INNER JOIN exercise_sessions es ON el.session_id = es.id " +
            "WHERE es.user_id = #{userId} " +
            "AND el.exercise_type_id = #{exerciseTypeId} " +
            "AND el.perceived_exertion IS NOT NULL " +
            "AND el.completed = 1 " +
            "AND el.deleted = 0 AND es.deleted = 0")
    Integer getMaxPerceivedExertion(@Param("userId") Long userId, @Param("exerciseTypeId") Long exerciseTypeId);

    /**
     * Reorder exercises in a session
     */
    @Update("UPDATE exercise_logs SET order_in_session = #{newOrder}, updated_at = datetime('now') " +
            "WHERE id = #{logId} AND session_id = #{sessionId}")
    int updateExerciseOrder(@Param("logId") Long logId, @Param("sessionId") Long sessionId, @Param("newOrder") Integer newOrder);
}