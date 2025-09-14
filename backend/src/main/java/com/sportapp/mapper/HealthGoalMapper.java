package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.HealthGoal;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Mapper interface for HealthGoal entity
 */
@Mapper
public interface HealthGoalMapper extends BaseMapper<HealthGoal> {

    /**
     * Find health goals by user ID
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} AND deleted = 0 ORDER BY priority ASC, created_at DESC")
    List<HealthGoal> findByUserId(@Param("userId") Long userId);

    /**
     * Find health goals by user ID and status
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} AND status = #{status} " +
            "AND deleted = 0 ORDER BY priority ASC, target_date ASC")
    List<HealthGoal> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);

    /**
     * Find active health goals by user ID
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} AND status = 'active' " +
            "AND deleted = 0 ORDER BY priority ASC, target_date ASC")
    List<HealthGoal> findActiveByUserId(@Param("userId") Long userId);

    /**
     * Find health goals by goal type
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} AND goal_type = #{goalType} " +
            "AND deleted = 0 ORDER BY created_at DESC")
    List<HealthGoal> findByUserIdAndGoalType(@Param("userId") Long userId, @Param("goalType") String goalType);

    /**
     * Find health goals by priority
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} AND priority = #{priority} " +
            "AND deleted = 0 ORDER BY target_date ASC")
    List<HealthGoal> findByUserIdAndPriority(@Param("userId") Long userId, @Param("priority") Integer priority);

    /**
     * Find health goals due soon (within specified days)
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} AND status = 'active' " +
            "AND target_date BETWEEN DATE('now') AND DATE('now', '+' || #{days} || ' days') " +
            "AND deleted = 0 ORDER BY target_date ASC")
    List<HealthGoal> findDueSoon(@Param("userId") Long userId, @Param("days") int days);

    /**
     * Find overdue health goals
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} AND status = 'active' " +
            "AND target_date < DATE('now') " +
            "AND deleted = 0 ORDER BY target_date ASC")
    List<HealthGoal> findOverdue(@Param("userId") Long userId);

    /**
     * Find completed health goals within date range
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} AND status = 'completed' " +
            "AND completed_at BETWEEN #{startDate} AND #{endDate} " +
            "AND deleted = 0 ORDER BY completed_at DESC")
    List<HealthGoal> findCompletedInDateRange(@Param("userId") Long userId,
                                             @Param("startDate") LocalDateTime startDate,
                                             @Param("endDate") LocalDateTime endDate);

    /**
     * Search health goals by title or description
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} " +
            "AND (LOWER(title) LIKE LOWER(#{searchTerm}) OR LOWER(description) LIKE LOWER(#{searchTerm})) " +
            "AND deleted = 0 ORDER BY priority ASC, created_at DESC")
    List<HealthGoal> searchByUserIdAndTerm(@Param("userId") Long userId, @Param("searchTerm") String searchTerm);

    /**
     * Update goal progress
     */
    @Update("UPDATE health_goals SET " +
            "current_value = #{currentValue}, " +
            "current_value_secondary = #{currentValueSecondary}, " +
            "completion_percentage = #{completionPercentage}, " +
            "last_updated_value = #{lastUpdatedValue}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{goalId} AND user_id = #{userId} AND deleted = 0")
    int updateGoalProgress(@Param("goalId") Long goalId,
                          @Param("userId") Long userId,
                          @Param("currentValue") BigDecimal currentValue,
                          @Param("currentValueSecondary") BigDecimal currentValueSecondary,
                          @Param("completionPercentage") BigDecimal completionPercentage,
                          @Param("lastUpdatedValue") LocalDateTime lastUpdatedValue);

    /**
     * Update goal status
     */
    @Update("UPDATE health_goals SET " +
            "status = #{status}, " +
            "completed_at = #{completedAt}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{goalId} AND user_id = #{userId} AND deleted = 0")
    int updateGoalStatus(@Param("goalId") Long goalId,
                        @Param("userId") Long userId,
                        @Param("status") String status,
                        @Param("completedAt") LocalDateTime completedAt);

    /**
     * Update reminder settings
     */
    @Update("UPDATE health_goals SET " +
            "reminder_frequency = #{reminderFrequency}, " +
            "reminder_time = #{reminderTime}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{goalId} AND user_id = #{userId} AND deleted = 0")
    int updateReminderSettings(@Param("goalId") Long goalId,
                              @Param("userId") Long userId,
                              @Param("reminderFrequency") String reminderFrequency,
                              @Param("reminderTime") String reminderTime);

    /**
     * Update milestone achievement
     */
    @Update("UPDATE health_goals SET " +
            "achieved_milestones = #{achievedMilestones}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{goalId} AND user_id = #{userId} AND deleted = 0")
    int updateMilestoneAchievement(@Param("goalId") Long goalId,
                                  @Param("userId") Long userId,
                                  @Param("achievedMilestones") String achievedMilestones);

    /**
     * Update goal target date
     */
    @Update("UPDATE health_goals SET " +
            "target_date = #{targetDate}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{goalId} AND user_id = #{userId} AND deleted = 0")
    int updateTargetDate(@Param("goalId") Long goalId,
                        @Param("userId") Long userId,
                        @Param("targetDate") LocalDate targetDate);

    /**
     * Get goal statistics by user
     */
    @Select("SELECT " +
            "COUNT(*) as total_goals, " +
            "COUNT(CASE WHEN status = 'active' THEN 1 END) as active_goals, " +
            "COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_goals, " +
            "COUNT(CASE WHEN status = 'paused' THEN 1 END) as paused_goals, " +
            "COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_goals, " +
            "AVG(completion_percentage) as average_completion " +
            "FROM health_goals WHERE user_id = #{userId} AND deleted = 0")
    Map<String, Object> getGoalStatsByUserId(@Param("userId") Long userId);

    /**
     * Get goal type distribution for user
     */
    @Select("SELECT goal_type, COUNT(*) as count " +
            "FROM health_goals WHERE user_id = #{userId} AND deleted = 0 " +
            "GROUP BY goal_type ORDER BY count DESC")
    List<Map<String, Object>> getGoalTypeDistribution(@Param("userId") Long userId);

    /**
     * Get completion rate by goal type
     */
    @Select("SELECT " +
            "goal_type, " +
            "COUNT(*) as total_goals, " +
            "COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_goals, " +
            "ROUND((COUNT(CASE WHEN status = 'completed' THEN 1 END) * 100.0 / COUNT(*)), 2) as completion_rate " +
            "FROM health_goals WHERE user_id = #{userId} AND deleted = 0 " +
            "GROUP BY goal_type ORDER BY completion_rate DESC")
    List<Map<String, Object>> getCompletionRateByGoalType(@Param("userId") Long userId);

    /**
     * Get priority distribution for active goals
     */
    @Select("SELECT priority, COUNT(*) as count " +
            "FROM health_goals WHERE user_id = #{userId} AND status = 'active' AND deleted = 0 " +
            "GROUP BY priority ORDER BY priority ASC")
    List<Map<String, Object>> getPriorityDistribution(@Param("userId") Long userId);

    /**
     * Count goals by status
     */
    @Select("SELECT COUNT(*) FROM health_goals WHERE user_id = #{userId} AND status = #{status} AND deleted = 0")
    int countByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);

    /**
     * Get goals needing reminders today
     */
    @Select("SELECT * FROM health_goals " +
            "WHERE user_id = #{userId} AND status = 'active' " +
            "AND reminder_frequency != 'none' " +
            "AND deleted = 0 " +
            "ORDER BY priority ASC")
    List<HealthGoal> getGoalsNeedingReminders(@Param("userId") Long userId);

    /**
     * Get recent goal activity (recently created or updated)
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} " +
            "AND (created_at >= DATE('now', '-' || #{days} || ' days') OR " +
            "     last_updated_value >= DATETIME('now', '-' || #{days} || ' days')) " +
            "AND deleted = 0 ORDER BY COALESCE(last_updated_value, created_at) DESC")
    List<HealthGoal> getRecentActivity(@Param("userId") Long userId, @Param("days") int days);

    /**
     * Get goals dashboard summary
     */
    @Select("SELECT " +
            "goal_type, " +
            "title, " +
            "completion_percentage, " +
            "target_date, " +
            "status, " +
            "priority " +
            "FROM health_goals " +
            "WHERE user_id = #{userId} AND status = 'active' " +
            "AND deleted = 0 " +
            "ORDER BY priority ASC, target_date ASC " +
            "LIMIT #{limit}")
    List<Map<String, Object>> getDashboardSummary(@Param("userId") Long userId, @Param("limit") int limit);

    /**
     * Get goals by completion percentage range
     */
    @Select("SELECT * FROM health_goals WHERE user_id = #{userId} " +
            "AND completion_percentage BETWEEN #{minPercentage} AND #{maxPercentage} " +
            "AND deleted = 0 ORDER BY completion_percentage DESC")
    List<HealthGoal> findByCompletionPercentageRange(@Param("userId") Long userId,
                                                    @Param("minPercentage") BigDecimal minPercentage,
                                                    @Param("maxPercentage") BigDecimal maxPercentage);

    /**
     * Count total active goals for user
     */
    @Select("SELECT COUNT(*) FROM health_goals WHERE user_id = #{userId} AND status = 'active' AND deleted = 0")
    int countActiveGoals(@Param("userId") Long userId);
}