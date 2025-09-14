package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.HealthEvent;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Mapper interface for HealthEvent entity
 */
@Mapper
public interface HealthEventMapper extends BaseMapper<HealthEvent> {

    /**
     * Find health events by user ID
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND deleted = 0 ORDER BY event_date DESC")
    List<HealthEvent> findByUserId(@Param("userId") Long userId);

    /**
     * Find health events by user ID and event type
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND event_type = #{eventType} " +
            "AND deleted = 0 ORDER BY event_date DESC")
    List<HealthEvent> findByUserIdAndEventType(@Param("userId") Long userId, @Param("eventType") String eventType);

    /**
     * Find health events by user ID and status
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND status = #{status} " +
            "AND deleted = 0 ORDER BY event_date ASC")
    List<HealthEvent> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);

    /**
     * Find upcoming health events (scheduled appointments)
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND status = 'scheduled' " +
            "AND event_date > DATETIME('now') " +
            "AND deleted = 0 ORDER BY event_date ASC")
    List<HealthEvent> findUpcomingByUserId(@Param("userId") Long userId);

    /**
     * Find health events within date range
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} " +
            "AND event_date BETWEEN #{startDate} AND #{endDate} " +
            "AND deleted = 0 ORDER BY event_date DESC")
    List<HealthEvent> findByUserIdAndDateRange(@Param("userId") Long userId,
                                              @Param("startDate") LocalDateTime startDate,
                                              @Param("endDate") LocalDateTime endDate);

    /**
     * Find emergency health events
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND is_emergency = 1 " +
            "AND deleted = 0 ORDER BY event_date DESC")
    List<HealthEvent> findEmergencyByUserId(@Param("userId") Long userId);

    /**
     * Find health events by severity
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND severity = #{severity} " +
            "AND deleted = 0 ORDER BY event_date DESC")
    List<HealthEvent> findByUserIdAndSeverity(@Param("userId") Long userId, @Param("severity") String severity);

    /**
     * Find health events by healthcare provider
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} " +
            "AND LOWER(healthcare_provider) LIKE LOWER(#{provider}) " +
            "AND deleted = 0 ORDER BY event_date DESC")
    List<HealthEvent> findByUserIdAndProvider(@Param("userId") Long userId, @Param("provider") String provider);

    /**
     * Find health events requiring follow-up
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND follow_up_required = 1 " +
            "AND (follow_up_date IS NULL OR status != 'completed') " +
            "AND deleted = 0 ORDER BY event_date ASC")
    List<HealthEvent> findRequiringFollowUp(@Param("userId") Long userId);

    /**
     * Find overdue follow-up events
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND follow_up_required = 1 " +
            "AND follow_up_date < DATETIME('now') AND status != 'completed' " +
            "AND deleted = 0 ORDER BY follow_up_date ASC")
    List<HealthEvent> findOverdueFollowUp(@Param("userId") Long userId);

    /**
     * Find events needing reminders
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} AND status = 'scheduled' " +
            "AND reminder_minutes > 0 " +
            "AND event_date BETWEEN DATETIME('now', '+' || reminder_minutes || ' minutes') " +
            "AND DATETIME('now', '+' || (reminder_minutes + 60) || ' minutes') " +
            "AND deleted = 0 ORDER BY event_date ASC")
    List<HealthEvent> findNeedingReminders(@Param("userId") Long userId);

    /**
     * Search health events by title, description, or notes
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} " +
            "AND (LOWER(title) LIKE LOWER(#{searchTerm}) " +
            "OR LOWER(description) LIKE LOWER(#{searchTerm}) " +
            "OR LOWER(notes) LIKE LOWER(#{searchTerm})) " +
            "AND deleted = 0 ORDER BY event_date DESC")
    List<HealthEvent> searchByUserIdAndTerm(@Param("userId") Long userId, @Param("searchTerm") String searchTerm);

    /**
     * Update event status
     */
    @Update("UPDATE health_events SET " +
            "status = #{status}, " +
            "completed_at = #{completedAt}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{eventId} AND user_id = #{userId} AND deleted = 0")
    int updateEventStatus(@Param("eventId") Long eventId,
                         @Param("userId") Long userId,
                         @Param("status") String status,
                         @Param("completedAt") LocalDateTime completedAt);

    /**
     * Update follow-up information
     */
    @Update("UPDATE health_events SET " +
            "follow_up_required = #{followUpRequired}, " +
            "follow_up_date = #{followUpDate}, " +
            "follow_up_notes = #{followUpNotes}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{eventId} AND user_id = #{userId} AND deleted = 0")
    int updateFollowUpInfo(@Param("eventId") Long eventId,
                          @Param("userId") Long userId,
                          @Param("followUpRequired") Boolean followUpRequired,
                          @Param("followUpDate") LocalDateTime followUpDate,
                          @Param("followUpNotes") String followUpNotes);

    /**
     * Reschedule event
     */
    @Update("UPDATE health_events SET " +
            "event_date = #{newEventDate}, " +
            "status = 'scheduled', " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{eventId} AND user_id = #{userId} AND deleted = 0")
    int rescheduleEvent(@Param("eventId") Long eventId,
                       @Param("userId") Long userId,
                       @Param("newEventDate") LocalDateTime newEventDate);

    /**
     * Get event statistics by user
     */
    @Select("SELECT " +
            "COUNT(*) as total_events, " +
            "COUNT(CASE WHEN event_type = 'appointment' THEN 1 END) as appointments, " +
            "COUNT(CASE WHEN event_type = 'symptom' THEN 1 END) as symptoms, " +
            "COUNT(CASE WHEN event_type = 'medication' THEN 1 END) as medication_events, " +
            "COUNT(CASE WHEN event_type = 'emergency' THEN 1 END) as emergencies, " +
            "COUNT(CASE WHEN status = 'scheduled' THEN 1 END) as scheduled, " +
            "COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed, " +
            "COUNT(CASE WHEN follow_up_required = 1 THEN 1 END) as requiring_followup " +
            "FROM health_events WHERE user_id = #{userId} AND deleted = 0")
    Map<String, Object> getEventStatsByUserId(@Param("userId") Long userId);

    /**
     * Get event type distribution
     */
    @Select("SELECT event_type, COUNT(*) as count " +
            "FROM health_events WHERE user_id = #{userId} AND deleted = 0 " +
            "GROUP BY event_type ORDER BY count DESC")
    List<Map<String, Object>> getEventTypeDistribution(@Param("userId") Long userId);

    /**
     * Get monthly event counts for charts
     */
    @Select("SELECT " +
            "strftime('%Y-%m', event_date) as month, " +
            "COUNT(*) as total_events, " +
            "COUNT(CASE WHEN event_type = 'appointment' THEN 1 END) as appointments, " +
            "COUNT(CASE WHEN event_type = 'symptom' THEN 1 END) as symptoms " +
            "FROM health_events " +
            "WHERE user_id = #{userId} " +
            "AND event_date BETWEEN #{startDate} AND #{endDate} " +
            "AND deleted = 0 " +
            "GROUP BY strftime('%Y-%m', event_date) " +
            "ORDER BY strftime('%Y-%m', event_date)")
    List<Map<String, Object>> getMonthlyEventCounts(@Param("userId") Long userId,
                                                    @Param("startDate") LocalDateTime startDate,
                                                    @Param("endDate") LocalDateTime endDate);

    /**
     * Get provider statistics
     */
    @Select("SELECT " +
            "healthcare_provider, " +
            "provider_specialty, " +
            "COUNT(*) as visit_count, " +
            "MAX(event_date) as last_visit " +
            "FROM health_events " +
            "WHERE user_id = #{userId} AND healthcare_provider IS NOT NULL " +
            "AND deleted = 0 " +
            "GROUP BY healthcare_provider, provider_specialty " +
            "ORDER BY visit_count DESC")
    List<Map<String, Object>> getProviderStatistics(@Param("userId") Long userId);

    /**
     * Count events by status
     */
    @Select("SELECT COUNT(*) FROM health_events WHERE user_id = #{userId} AND status = #{status} AND deleted = 0")
    int countByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);

    /**
     * Count emergency events
     */
    @Select("SELECT COUNT(*) FROM health_events WHERE user_id = #{userId} AND is_emergency = 1 AND deleted = 0")
    int countEmergencyEvents(@Param("userId") Long userId);

    /**
     * Get recent events for dashboard
     */
    @Select("SELECT * FROM health_events WHERE user_id = #{userId} " +
            "AND deleted = 0 ORDER BY event_date DESC LIMIT #{limit}")
    List<HealthEvent> getRecentEvents(@Param("userId") Long userId, @Param("limit") int limit);

    /**
     * Get events calendar view (next 30 days)
     */
    @Select("SELECT " +
            "event_type, " +
            "title, " +
            "event_date, " +
            "duration_minutes, " +
            "location, " +
            "healthcare_provider, " +
            "status " +
            "FROM health_events " +
            "WHERE user_id = #{userId} AND status = 'scheduled' " +
            "AND event_date BETWEEN DATETIME('now') AND DATETIME('now', '+30 days') " +
            "AND deleted = 0 " +
            "ORDER BY event_date ASC")
    List<Map<String, Object>> getCalendarEvents(@Param("userId") Long userId);
}