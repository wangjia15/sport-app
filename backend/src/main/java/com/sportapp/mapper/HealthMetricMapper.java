package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.HealthMetric;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Mapper interface for HealthMetric entity
 */
@Mapper
public interface HealthMetricMapper extends BaseMapper<HealthMetric> {

    /**
     * Find health metrics by user ID and metric type
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND deleted = 0 ORDER BY recorded_at DESC")
    List<HealthMetric> findByUserIdAndMetricType(@Param("userId") Long userId, @Param("metricType") String metricType);

    /**
     * Find health metrics by user ID within date range
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} " +
            "AND recorded_at BETWEEN #{startDate} AND #{endDate} " +
            "AND deleted = 0 ORDER BY recorded_at DESC")
    List<HealthMetric> findByUserIdAndDateRange(@Param("userId") Long userId,
                                               @Param("startDate") LocalDateTime startDate,
                                               @Param("endDate") LocalDateTime endDate);

    /**
     * Find health metrics by user ID, metric type, and date range
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND recorded_at BETWEEN #{startDate} AND #{endDate} " +
            "AND deleted = 0 ORDER BY recorded_at DESC")
    List<HealthMetric> findByUserIdMetricTypeAndDateRange(@Param("userId") Long userId,
                                                         @Param("metricType") String metricType,
                                                         @Param("startDate") LocalDateTime startDate,
                                                         @Param("endDate") LocalDateTime endDate);

    /**
     * Find recent health metrics by user ID
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} " +
            "AND deleted = 0 ORDER BY recorded_at DESC LIMIT #{limit}")
    List<HealthMetric> findRecentByUserId(@Param("userId") Long userId, @Param("limit") int limit);

    /**
     * Find recent health metrics by user ID and metric type
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND deleted = 0 ORDER BY recorded_at DESC LIMIT #{limit}")
    List<HealthMetric> findRecentByUserIdAndMetricType(@Param("userId") Long userId,
                                                      @Param("metricType") String metricType,
                                                      @Param("limit") int limit);

    /**
     * Find latest health metric by user ID and metric type
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND deleted = 0 ORDER BY recorded_at DESC LIMIT 1")
    HealthMetric findLatestByUserIdAndMetricType(@Param("userId") Long userId, @Param("metricType") String metricType);

    /**
     * Find custom health metrics by user ID
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} AND metric_type = 'custom' " +
            "AND deleted = 0 ORDER BY recorded_at DESC")
    List<HealthMetric> findCustomMetricsByUserId(@Param("userId") Long userId);

    /**
     * Find health metrics by device source
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} AND device_source = #{deviceSource} " +
            "AND deleted = 0 ORDER BY recorded_at DESC")
    List<HealthMetric> findByUserIdAndDeviceSource(@Param("userId") Long userId, @Param("deviceSource") String deviceSource);

    /**
     * Find health metrics by quality rating
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} AND quality_rating = #{qualityRating} " +
            "AND deleted = 0 ORDER BY recorded_at DESC")
    List<HealthMetric> findByUserIdAndQualityRating(@Param("userId") Long userId, @Param("qualityRating") Integer qualityRating);

    /**
     * Search health metrics by notes
     */
    @Select("SELECT * FROM health_metrics WHERE user_id = #{userId} " +
            "AND (LOWER(notes) LIKE LOWER(#{searchTerm}) OR LOWER(metric_name) LIKE LOWER(#{searchTerm})) " +
            "AND deleted = 0 ORDER BY recorded_at DESC")
    List<HealthMetric> searchByUserIdAndNotes(@Param("userId") Long userId, @Param("searchTerm") String searchTerm);

    /**
     * Get metric statistics for chart data - averages by day
     */
    @Select("SELECT DATE(recorded_at) as date, " +
            "AVG(value) as average_value, " +
            "AVG(value_secondary) as average_value_secondary, " +
            "MIN(value) as min_value, " +
            "MAX(value) as max_value, " +
            "COUNT(*) as count " +
            "FROM health_metrics " +
            "WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND recorded_at BETWEEN #{startDate} AND #{endDate} " +
            "AND deleted = 0 " +
            "GROUP BY DATE(recorded_at) " +
            "ORDER BY DATE(recorded_at)")
    List<Map<String, Object>> getMetricStatsByDay(@Param("userId") Long userId,
                                                  @Param("metricType") String metricType,
                                                  @Param("startDate") LocalDateTime startDate,
                                                  @Param("endDate") LocalDateTime endDate);

    /**
     * Get metric statistics for chart data - averages by week
     */
    @Select("SELECT strftime('%Y-%W', recorded_at) as week, " +
            "AVG(value) as average_value, " +
            "AVG(value_secondary) as average_value_secondary, " +
            "MIN(value) as min_value, " +
            "MAX(value) as max_value, " +
            "COUNT(*) as count " +
            "FROM health_metrics " +
            "WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND recorded_at BETWEEN #{startDate} AND #{endDate} " +
            "AND deleted = 0 " +
            "GROUP BY strftime('%Y-%W', recorded_at) " +
            "ORDER BY strftime('%Y-%W', recorded_at)")
    List<Map<String, Object>> getMetricStatsByWeek(@Param("userId") Long userId,
                                                   @Param("metricType") String metricType,
                                                   @Param("startDate") LocalDateTime startDate,
                                                   @Param("endDate") LocalDateTime endDate);

    /**
     * Get metric statistics for chart data - averages by month
     */
    @Select("SELECT strftime('%Y-%m', recorded_at) as month, " +
            "AVG(value) as average_value, " +
            "AVG(value_secondary) as average_value_secondary, " +
            "MIN(value) as min_value, " +
            "MAX(value) as max_value, " +
            "COUNT(*) as count " +
            "FROM health_metrics " +
            "WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND recorded_at BETWEEN #{startDate} AND #{endDate} " +
            "AND deleted = 0 " +
            "GROUP BY strftime('%Y-%m', recorded_at) " +
            "ORDER BY strftime('%Y-%m', recorded_at)")
    List<Map<String, Object>> getMetricStatsByMonth(@Param("userId") Long userId,
                                                    @Param("metricType") String metricType,
                                                    @Param("startDate") LocalDateTime startDate,
                                                    @Param("endDate") LocalDateTime endDate);

    /**
     * Get overall metric statistics for a user and metric type
     */
    @Select("SELECT " +
            "COUNT(*) as total_records, " +
            "AVG(value) as average_value, " +
            "AVG(value_secondary) as average_value_secondary, " +
            "MIN(value) as min_value, " +
            "MAX(value) as max_value, " +
            "MIN(recorded_at) as first_recorded, " +
            "MAX(recorded_at) as last_recorded " +
            "FROM health_metrics " +
            "WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND deleted = 0")
    Map<String, Object> getOverallMetricStats(@Param("userId") Long userId, @Param("metricType") String metricType);

    /**
     * Count metrics by user ID and metric type
     */
    @Select("SELECT COUNT(*) FROM health_metrics WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND deleted = 0")
    int countByUserIdAndMetricType(@Param("userId") Long userId, @Param("metricType") String metricType);

    /**
     * Count total metrics by user ID
     */
    @Select("SELECT COUNT(*) FROM health_metrics WHERE user_id = #{userId} AND deleted = 0")
    int countByUserId(@Param("userId") Long userId);

    /**
     * Get distinct metric types for a user
     */
    @Select("SELECT DISTINCT metric_type FROM health_metrics WHERE user_id = #{userId} " +
            "AND deleted = 0 ORDER BY metric_type")
    List<String> getDistinctMetricTypes(@Param("userId") Long userId);

    /**
     * Get distinct device sources for a user
     */
    @Select("SELECT DISTINCT device_source FROM health_metrics WHERE user_id = #{userId} " +
            "AND deleted = 0 ORDER BY device_source")
    List<String> getDistinctDeviceSources(@Param("userId") Long userId);

    /**
     * Get BMI calculation data - latest weight and height from profile
     */
    @Select("SELECT hm.value as weight, hp.height_cm as height " +
            "FROM health_metrics hm " +
            "LEFT JOIN health_profiles hp ON hm.user_id = hp.user_id " +
            "WHERE hm.user_id = #{userId} AND hm.metric_type = 'weight' " +
            "AND hm.deleted = 0 AND hp.deleted = 0 " +
            "ORDER BY hm.recorded_at DESC LIMIT 1")
    Map<String, Object> getBMICalculationData(@Param("userId") Long userId);

    /**
     * Get trend data for specific metric - last N readings
     */
    @Select("SELECT value, value_secondary, recorded_at, quality_rating " +
            "FROM health_metrics " +
            "WHERE user_id = #{userId} AND metric_type = #{metricType} " +
            "AND deleted = 0 " +
            "ORDER BY recorded_at DESC " +
            "LIMIT #{limit}")
    List<Map<String, Object>> getMetricTrendData(@Param("userId") Long userId,
                                                 @Param("metricType") String metricType,
                                                 @Param("limit") int limit);

    /**
     * Get latest metrics summary for dashboard
     */
    @Select("SELECT " +
            "metric_type, " +
            "value, " +
            "value_secondary, " +
            "unit, " +
            "recorded_at, " +
            "quality_rating " +
            "FROM ( " +
            "  SELECT *, " +
            "  ROW_NUMBER() OVER (PARTITION BY metric_type ORDER BY recorded_at DESC) as rn " +
            "  FROM health_metrics " +
            "  WHERE user_id = #{userId} AND deleted = 0 " +
            ") " +
            "WHERE rn = 1 " +
            "ORDER BY metric_type")
    List<Map<String, Object>> getLatestMetricsSummary(@Param("userId") Long userId);
}