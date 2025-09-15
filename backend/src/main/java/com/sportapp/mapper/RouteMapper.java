package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.Route;
import org.apache.ibatis.annotations.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Mapper interface for Route entity
 */
@Mapper
public interface RouteMapper extends BaseMapper<Route> {

    /**
     * Find routes by user ID
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findByUserId(@Param("userId") Long userId);

    /**
     * Find routes by exercise session ID
     */
    @Select("SELECT * FROM routes WHERE exercise_session_id = #{exerciseSessionId} AND deleted = 0")
    List<Route> findByExerciseSessionId(@Param("exerciseSessionId") Long exerciseSessionId);

    /**
     * Find public routes for discovery
     */
    @Select("SELECT * FROM routes WHERE is_public = 1 AND deleted = 0 ORDER BY start_time DESC LIMIT #{limit}")
    List<Route> findPublicRoutes(@Param("limit") Integer limit);

    /**
     * Find favorite routes by user
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND is_favorite = 1 AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findFavoritesByUserId(@Param("userId") Long userId);

    /**
     * Find routes by privacy level
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND privacy_level = #{privacyLevel} AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findByUserIdAndPrivacyLevel(@Param("userId") Long userId, @Param("privacyLevel") String privacyLevel);

    /**
     * Find routes within date range
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND start_time >= #{startDate} AND start_time <= #{endDate} AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findByUserIdAndDateRange(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    /**
     * Find routes by tags (contains search)
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND tags LIKE CONCAT('%', #{tag}, '%') AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findByUserIdAndTag(@Param("userId") Long userId, @Param("tag") String tag);

    /**
     * Find routes by surface type
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND surface_type = #{surfaceType} AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findByUserIdAndSurfaceType(@Param("userId") Long userId, @Param("surfaceType") String surfaceType);

    /**
     * Find currently recording routes (no end time)
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND end_time IS NULL AND deleted = 0")
    List<Route> findActiveRecordingByUserId(@Param("userId") Long userId);

    /**
     * Find completed routes (with end time)
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND end_time IS NOT NULL AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findCompletedByUserId(@Param("userId") Long userId);

    /**
     * Find routes within a distance range
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND total_distance >= #{minDistance} AND total_distance <= #{maxDistance} AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findByUserIdAndDistanceRange(@Param("userId") Long userId, @Param("minDistance") Double minDistance, @Param("maxDistance") Double maxDistance);

    /**
     * Find routes within duration range (in seconds)
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND total_duration >= #{minDuration} AND total_duration <= #{maxDuration} AND deleted = 0 ORDER BY start_time DESC")
    List<Route> findByUserIdAndDurationRange(@Param("userId") Long userId, @Param("minDuration") Integer minDuration, @Param("maxDuration") Integer maxDuration);

    /**
     * Find routes with minimum elevation gain
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND total_elevation_gain >= #{minElevation} AND deleted = 0 ORDER BY total_elevation_gain DESC")
    List<Route> findByUserIdAndMinElevation(@Param("userId") Long userId, @Param("minElevation") Double minElevation);

    /**
     * Update route as completed
     */
    @Update("UPDATE routes SET end_time = #{endTime}, total_distance = #{totalDistance}, total_duration = #{totalDuration}, " +
            "total_elevation_gain = #{totalElevationGain}, total_elevation_loss = #{totalElevationLoss}, " +
            "max_speed = #{maxSpeed}, avg_speed = #{avgSpeed}, min_altitude = #{minAltitude}, max_altitude = #{maxAltitude}, " +
            "end_latitude = #{endLatitude}, end_longitude = #{endLongitude}, total_points = #{totalPoints}, " +
            "compressed_points = #{compressedPoints}, compression_ratio = #{compressionRatio}, updated_at = NOW() " +
            "WHERE id = #{id}")
    int completeRoute(@Param("id") Long id, @Param("endTime") LocalDateTime endTime,
                     @Param("totalDistance") Double totalDistance, @Param("totalDuration") Integer totalDuration,
                     @Param("totalElevationGain") Double totalElevationGain, @Param("totalElevationLoss") Double totalElevationLoss,
                     @Param("maxSpeed") Double maxSpeed, @Param("avgSpeed") Double avgSpeed,
                     @Param("minAltitude") Double minAltitude, @Param("maxAltitude") Double maxAltitude,
                     @Param("endLatitude") Double endLatitude, @Param("endLongitude") Double endLongitude,
                     @Param("totalPoints") Integer totalPoints, @Param("compressedPoints") Integer compressedPoints,
                     @Param("compressionRatio") Double compressionRatio);

    /**
     * Update route privacy settings
     */
    @Update("UPDATE routes SET is_public = #{isPublic}, privacy_level = #{privacyLevel}, updated_at = NOW() WHERE id = #{id}")
    int updatePrivacySettings(@Param("id") Long id, @Param("isPublic") Boolean isPublic, @Param("privacyLevel") String privacyLevel);

    /**
     * Toggle favorite status
     */
    @Update("UPDATE routes SET is_favorite = #{isFavorite}, updated_at = NOW() WHERE id = #{id}")
    int updateFavoriteStatus(@Param("id") Long id, @Param("isFavorite") Boolean isFavorite);

    /**
     * Update route metadata
     */
    @Update("UPDATE routes SET name = #{name}, description = #{description}, tags = #{tags}, " +
            "weather_conditions = #{weatherConditions}, surface_type = #{surfaceType}, updated_at = NOW() WHERE id = #{id}")
    int updateMetadata(@Param("id") Long id, @Param("name") String name, @Param("description") String description,
                      @Param("tags") String tags, @Param("weatherConditions") String weatherConditions,
                      @Param("surfaceType") String surfaceType);

    /**
     * Get route statistics for user
     */
    @Select("SELECT COUNT(*) as total_routes, " +
            "COALESCE(SUM(total_distance), 0) as total_distance, " +
            "COALESCE(SUM(total_duration), 0) as total_duration, " +
            "COALESCE(SUM(total_elevation_gain), 0) as total_elevation_gain, " +
            "COALESCE(AVG(avg_speed), 0) as avg_speed " +
            "FROM routes WHERE user_id = #{userId} AND end_time IS NOT NULL AND deleted = 0")
    @Results({
        @Result(property = "totalRoutes", column = "total_routes"),
        @Result(property = "totalDistance", column = "total_distance"),
        @Result(property = "totalDuration", column = "total_duration"),
        @Result(property = "totalElevationGain", column = "total_elevation_gain"),
        @Result(property = "avgSpeed", column = "avg_speed")
    })
    RouteStatistics getRouteStatistics(@Param("userId") Long userId);

    /**
     * Find routes near a specific location (within radius)
     * Using simple bounding box approximation for performance
     */
    @Select("SELECT * FROM routes WHERE " +
            "start_latitude BETWEEN #{minLat} AND #{maxLat} AND " +
            "start_longitude BETWEEN #{minLon} AND #{maxLon} AND " +
            "is_public = 1 AND deleted = 0 " +
            "ORDER BY start_time DESC LIMIT #{limit}")
    List<Route> findRoutesNearLocation(@Param("minLat") Double minLat, @Param("maxLat") Double maxLat,
                                     @Param("minLon") Double minLon, @Param("maxLon") Double maxLon,
                                     @Param("limit") Integer limit);

    /**
     * Search routes by name or description
     */
    @Select("SELECT * FROM routes WHERE user_id = #{userId} AND " +
            "(name LIKE CONCAT('%', #{query}, '%') OR description LIKE CONCAT('%', #{query}, '%')) AND " +
            "deleted = 0 ORDER BY start_time DESC")
    List<Route> searchRoutes(@Param("userId") Long userId, @Param("query") String query);

    /**
     * Get monthly route summary
     */
    @Select("SELECT YEAR(start_time) as year, MONTH(start_time) as month, " +
            "COUNT(*) as route_count, " +
            "COALESCE(SUM(total_distance), 0) as total_distance, " +
            "COALESCE(SUM(total_duration), 0) as total_duration " +
            "FROM routes WHERE user_id = #{userId} AND end_time IS NOT NULL AND deleted = 0 " +
            "GROUP BY YEAR(start_time), MONTH(start_time) " +
            "ORDER BY year DESC, month DESC")
    @Results({
        @Result(property = "year", column = "year"),
        @Result(property = "month", column = "month"),
        @Result(property = "routeCount", column = "route_count"),
        @Result(property = "totalDistance", column = "total_distance"),
        @Result(property = "totalDuration", column = "total_duration")
    })
    List<MonthlySummary> getMonthlySummary(@Param("userId") Long userId);

    /**
     * Inner class for route statistics
     */
    class RouteStatistics {
        private Long totalRoutes;
        private Double totalDistance;
        private Long totalDuration;
        private Double totalElevationGain;
        private Double avgSpeed;

        // Getters and setters
        public Long getTotalRoutes() { return totalRoutes; }
        public void setTotalRoutes(Long totalRoutes) { this.totalRoutes = totalRoutes; }
        public Double getTotalDistance() { return totalDistance; }
        public void setTotalDistance(Double totalDistance) { this.totalDistance = totalDistance; }
        public Long getTotalDuration() { return totalDuration; }
        public void setTotalDuration(Long totalDuration) { this.totalDuration = totalDuration; }
        public Double getTotalElevationGain() { return totalElevationGain; }
        public void setTotalElevationGain(Double totalElevationGain) { this.totalElevationGain = totalElevationGain; }
        public Double getAvgSpeed() { return avgSpeed; }
        public void setAvgSpeed(Double avgSpeed) { this.avgSpeed = avgSpeed; }
    }

    /**
     * Inner class for monthly summary
     */
    class MonthlySummary {
        private Integer year;
        private Integer month;
        private Long routeCount;
        private Double totalDistance;
        private Long totalDuration;

        // Getters and setters
        public Integer getYear() { return year; }
        public void setYear(Integer year) { this.year = year; }
        public Integer getMonth() { return month; }
        public void setMonth(Integer month) { this.month = month; }
        public Long getRouteCount() { return routeCount; }
        public void setRouteCount(Long routeCount) { this.routeCount = routeCount; }
        public Double getTotalDistance() { return totalDistance; }
        public void setTotalDistance(Double totalDistance) { this.totalDistance = totalDistance; }
        public Long getTotalDuration() { return totalDuration; }
        public void setTotalDuration(Long totalDuration) { this.totalDuration = totalDuration; }
    }
}