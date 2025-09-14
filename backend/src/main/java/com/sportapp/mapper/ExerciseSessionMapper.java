package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.ExerciseSession;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Mapper interface for ExerciseSession entity
 */
@Mapper
public interface ExerciseSessionMapper extends BaseMapper<ExerciseSession> {

    /**
     * Find sessions by user ID
     */
    @Select("SELECT * FROM exercise_sessions WHERE user_id = #{userId} AND deleted = 0 ORDER BY session_date DESC")
    List<ExerciseSession> findByUserId(@Param("userId") Long userId);

    /**
     * Find sessions by user ID and status
     */
    @Select("SELECT * FROM exercise_sessions WHERE user_id = #{userId} AND status = #{status} AND deleted = 0 ORDER BY session_date DESC")
    List<ExerciseSession> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);

    /**
     * Find sessions by user ID within date range
     */
    @Select("SELECT * FROM exercise_sessions WHERE user_id = #{userId} " +
            "AND session_date >= #{startDate} AND session_date <= #{endDate} " +
            "AND deleted = 0 ORDER BY session_date DESC")
    List<ExerciseSession> findByUserIdAndDateRange(@Param("userId") Long userId,
                                                   @Param("startDate") LocalDateTime startDate,
                                                   @Param("endDate") LocalDateTime endDate);

    /**
     * Find recent sessions by user ID (last N sessions)
     */
    @Select("SELECT * FROM exercise_sessions WHERE user_id = #{userId} AND deleted = 0 " +
            "ORDER BY session_date DESC LIMIT #{limit}")
    List<ExerciseSession> findRecentByUserId(@Param("userId") Long userId, @Param("limit") int limit);

    /**
     * Find sessions by location
     */
    @Select("SELECT * FROM exercise_sessions WHERE user_id = #{userId} AND location = #{location} " +
            "AND deleted = 0 ORDER BY session_date DESC")
    List<ExerciseSession> findByUserIdAndLocation(@Param("userId") Long userId, @Param("location") String location);

    /**
     * Count sessions by user and status
     */
    @Select("SELECT COUNT(*) FROM exercise_sessions WHERE user_id = #{userId} AND status = #{status} AND deleted = 0")
    int countByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);

    /**
     * Get total workout time for user
     */
    @Select("SELECT COALESCE(SUM(duration_minutes), 0) FROM exercise_sessions " +
            "WHERE user_id = #{userId} AND status = 'completed' AND deleted = 0")
    int getTotalWorkoutMinutesByUserId(@Param("userId") Long userId);

    /**
     * Get total calories burned for user
     */
    @Select("SELECT COALESCE(SUM(total_calories_burned), 0) FROM exercise_sessions " +
            "WHERE user_id = #{userId} AND status = 'completed' AND deleted = 0")
    int getTotalCaloriesBurnedByUserId(@Param("userId") Long userId);

    /**
     * Get workout statistics for a specific time period
     */
    @Select("SELECT COUNT(*) as session_count, " +
            "COALESCE(SUM(duration_minutes), 0) as total_minutes, " +
            "COALESCE(SUM(total_calories_burned), 0) as total_calories " +
            "FROM exercise_sessions " +
            "WHERE user_id = #{userId} AND status = 'completed' " +
            "AND session_date >= #{startDate} AND session_date <= #{endDate} " +
            "AND deleted = 0")
    java.util.Map<String, Object> getWorkoutStatsByUserIdAndDateRange(@Param("userId") Long userId,
                                                                      @Param("startDate") LocalDateTime startDate,
                                                                      @Param("endDate") LocalDateTime endDate);

    /**
     * Find sessions that conflict with a given time range
     */
    @Select("SELECT * FROM exercise_sessions WHERE user_id = #{userId} AND status IN ('planned', 'in_progress') " +
            "AND ((session_date >= #{startTime} AND session_date <= #{endTime}) " +
            "OR (datetime(session_date, '+' || duration_minutes || ' minutes') >= #{startTime} " +
            "AND datetime(session_date, '+' || duration_minutes || ' minutes') <= #{endTime})) " +
            "AND deleted = 0 AND id != #{excludeSessionId}")
    List<ExerciseSession> findConflictingSessions(@Param("userId") Long userId,
                                                  @Param("startTime") LocalDateTime startTime,
                                                  @Param("endTime") LocalDateTime endTime,
                                                  @Param("excludeSessionId") Long excludeSessionId);

    /**
     * Update session status
     */
    @Update("UPDATE exercise_sessions SET status = #{status}, updated_at = datetime('now') " +
            "WHERE id = #{sessionId} AND user_id = #{userId}")
    int updateSessionStatus(@Param("sessionId") Long sessionId,
                           @Param("userId") Long userId,
                           @Param("status") String status);

    /**
     * Update session duration and calories
     */
    @Update("UPDATE exercise_sessions SET duration_minutes = #{durationMinutes}, " +
            "total_calories_burned = #{caloriesBurned}, status = #{status}, updated_at = datetime('now') " +
            "WHERE id = #{sessionId} AND user_id = #{userId}")
    int updateSessionCompletion(@Param("sessionId") Long sessionId,
                               @Param("userId") Long userId,
                               @Param("durationMinutes") Integer durationMinutes,
                               @Param("caloriesBurned") Integer caloriesBurned,
                               @Param("status") String status);

    /**
     * Find active (in-progress) session for user
     */
    @Select("SELECT * FROM exercise_sessions WHERE user_id = #{userId} AND status = 'in_progress' " +
            "AND deleted = 0 ORDER BY session_date DESC LIMIT 1")
    ExerciseSession findActiveSessionByUserId(@Param("userId") Long userId);

    /**
     * Search sessions by name or notes
     */
    @Select("SELECT * FROM exercise_sessions WHERE user_id = #{userId} " +
            "AND (LOWER(name) LIKE LOWER(#{searchTerm}) OR LOWER(notes) LIKE LOWER(#{searchTerm})) " +
            "AND deleted = 0 ORDER BY session_date DESC")
    List<ExerciseSession> searchByUserIdAndTerm(@Param("userId") Long userId, @Param("searchTerm") String searchTerm);
}