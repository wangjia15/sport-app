package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.RoutePoint;
import org.apache.ibatis.annotations.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Mapper interface for RoutePoint entity
 */
@Mapper
public interface RoutePointMapper extends BaseMapper<RoutePoint> {

    /**
     * Find all points for a route ordered by point_order
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findByRouteId(@Param("routeId") Long routeId);

    /**
     * Find compressed points for a route
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND is_compressed = 1 AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findCompressedByRouteId(@Param("routeId") Long routeId);

    /**
     * Find waypoints for a route
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND is_waypoint = 1 AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findWaypointsByRouteId(@Param("routeId") Long routeId);

    /**
     * Find points within a time range
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND timestamp >= #{startTime} AND timestamp <= #{endTime} AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findByRouteIdAndTimeRange(@Param("routeId") Long routeId, @Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * Find points with minimum GPS accuracy
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND accuracy <= #{maxAccuracy} AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findByRouteIdAndAccuracy(@Param("routeId") Long routeId, @Param("maxAccuracy") Double maxAccuracy);

    /**
     * Find points with heart rate data
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND heart_rate IS NOT NULL AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findWithHeartRateByRouteId(@Param("routeId") Long routeId);

    /**
     * Find points with cadence data
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND cadence IS NOT NULL AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findWithCadenceByRouteId(@Param("routeId") Long routeId);

    /**
     * Get point count for a route
     */
    @Select("SELECT COUNT(*) FROM route_points WHERE route_id = #{routeId} AND deleted = 0")
    Integer countByRouteId(@Param("routeId") Long routeId);

    /**
     * Get compressed point count for a route
     */
    @Select("SELECT COUNT(*) FROM route_points WHERE route_id = #{routeId} AND is_compressed = 1 AND deleted = 0")
    Integer countCompressedByRouteId(@Param("routeId") Long routeId);

    /**
     * Get first point of a route
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND deleted = 0 ORDER BY point_order ASC LIMIT 1")
    RoutePoint findFirstByRouteId(@Param("routeId") Long routeId);

    /**
     * Get last point of a route
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND deleted = 0 ORDER BY point_order DESC LIMIT 1")
    RoutePoint findLastByRouteId(@Param("routeId") Long routeId);

    /**
     * Find points within distance range from start
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND distance_from_start >= #{minDistance} AND distance_from_start <= #{maxDistance} AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findByRouteIdAndDistanceRange(@Param("routeId") Long routeId, @Param("minDistance") Double minDistance, @Param("maxDistance") Double maxDistance);

    /**
     * Find points with minimum speed
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND speed >= #{minSpeed} AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findByRouteIdAndMinSpeed(@Param("routeId") Long routeId, @Param("minSpeed") Double minSpeed);

    /**
     * Find points within altitude range
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND altitude >= #{minAltitude} AND altitude <= #{maxAltitude} AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findByRouteIdAndAltitudeRange(@Param("routeId") Long routeId, @Param("minAltitude") Double minAltitude, @Param("maxAltitude") Double maxAltitude);

    /**
     * Find points by point order range
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND point_order >= #{startOrder} AND point_order <= #{endOrder} AND deleted = 0 ORDER BY point_order ASC")
    List<RoutePoint> findByRouteIdAndOrderRange(@Param("routeId") Long routeId, @Param("startOrder") Integer startOrder, @Param("endOrder") Integer endOrder);

    /**
     * Find points with pagination
     */
    @Select("SELECT * FROM route_points WHERE route_id = #{routeId} AND deleted = 0 ORDER BY point_order ASC LIMIT #{offset}, #{limit}")
    List<RoutePoint> findByRouteIdWithPagination(@Param("routeId") Long routeId, @Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * Insert multiple route points in batch
     */
    @Insert("<script>" +
            "INSERT INTO route_points (route_id, point_order, latitude, longitude, altitude, accuracy, speed, heading, timestamp, " +
            "distance_from_start, elevation_gain, heart_rate, cadence, is_compressed, is_waypoint, waypoint_name, created_at, updated_at) VALUES " +
            "<foreach collection='points' item='point' separator=','>" +
            "(#{point.routeId}, #{point.pointOrder}, #{point.latitude}, #{point.longitude}, #{point.altitude}, " +
            "#{point.accuracy}, #{point.speed}, #{point.heading}, #{point.timestamp}, #{point.distanceFromStart}, " +
            "#{point.elevationGain}, #{point.heartRate}, #{point.cadence}, #{point.isCompressed}, #{point.isWaypoint}, " +
            "#{point.waypointName}, NOW(), NOW())" +
            "</foreach>" +
            "</script>")
    int insertBatch(@Param("points") List<RoutePoint> points);

    /**
     * Update point order for compression
     */
    @Update("UPDATE route_points SET point_order = #{newOrder}, is_compressed = #{isCompressed}, updated_at = NOW() WHERE id = #{id}")
    int updatePointOrder(@Param("id") Long id, @Param("newOrder") Integer newOrder, @Param("isCompressed") Boolean isCompressed);

    /**
     * Update distance from start for all points in a route
     */
    @Update("UPDATE route_points SET distance_from_start = #{distance}, updated_at = NOW() WHERE id = #{id}")
    int updateDistanceFromStart(@Param("id") Long id, @Param("distance") Double distance);

    /**
     * Update elevation gain for all points in a route
     */
    @Update("UPDATE route_points SET elevation_gain = #{elevationGain}, updated_at = NOW() WHERE id = #{id}")
    int updateElevationGain(@Param("id") Long id, @Param("elevationGain") Double elevationGain);

    /**
     * Mark waypoint
     */
    @Update("UPDATE route_points SET is_waypoint = #{isWaypoint}, waypoint_name = #{waypointName}, updated_at = NOW() WHERE id = #{id}")
    int updateWaypoint(@Param("id") Long id, @Param("isWaypoint") Boolean isWaypoint, @Param("waypointName") String waypointName);

    /**
     * Delete all points for a route
     */
    @Update("UPDATE route_points SET deleted = 1, updated_at = NOW() WHERE route_id = #{routeId}")
    int deleteByRouteId(@Param("routeId") Long routeId);

    /**
     * Delete compressed points (keep originals for recompression)
     */
    @Update("UPDATE route_points SET deleted = 1, updated_at = NOW() WHERE route_id = #{routeId} AND is_compressed = 1")
    int deleteCompressedByRouteId(@Param("routeId") Long routeId);

    /**
     * Get route elevation profile (sampling points for visualization)
     */
    @Select("SELECT point_order, distance_from_start, altitude, elevation_gain " +
            "FROM route_points WHERE route_id = #{routeId} AND altitude IS NOT NULL AND deleted = 0 " +
            "AND point_order % #{sampleRate} = 0 ORDER BY point_order ASC")
    @Results({
        @Result(property = "pointOrder", column = "point_order"),
        @Result(property = "distanceFromStart", column = "distance_from_start"),
        @Result(property = "altitude", column = "altitude"),
        @Result(property = "elevationGain", column = "elevation_gain")
    })
    List<ElevationPoint> getElevationProfile(@Param("routeId") Long routeId, @Param("sampleRate") Integer sampleRate);

    /**
     * Get speed profile for route analysis
     */
    @Select("SELECT point_order, distance_from_start, speed, timestamp " +
            "FROM route_points WHERE route_id = #{routeId} AND speed IS NOT NULL AND deleted = 0 " +
            "ORDER BY point_order ASC")
    @Results({
        @Result(property = "pointOrder", column = "point_order"),
        @Result(property = "distanceFromStart", column = "distance_from_start"),
        @Result(property = "speed", column = "speed"),
        @Result(property = "timestamp", column = "timestamp")
    })
    List<SpeedPoint> getSpeedProfile(@Param("routeId") Long routeId);

    /**
     * Get heart rate profile for route analysis
     */
    @Select("SELECT point_order, distance_from_start, heart_rate, timestamp " +
            "FROM route_points WHERE route_id = #{routeId} AND heart_rate IS NOT NULL AND deleted = 0 " +
            "ORDER BY point_order ASC")
    @Results({
        @Result(property = "pointOrder", column = "point_order"),
        @Result(property = "distanceFromStart", column = "distance_from_start"),
        @Result(property = "heartRate", column = "heart_rate"),
        @Result(property = "timestamp", column = "timestamp")
    })
    List<HeartRatePoint> getHeartRateProfile(@Param("routeId") Long routeId);

    /**
     * Get route statistics from points
     */
    @Select("SELECT " +
            "MIN(altitude) as min_altitude, " +
            "MAX(altitude) as max_altitude, " +
            "MAX(speed) as max_speed, " +
            "AVG(speed) as avg_speed, " +
            "MAX(distance_from_start) as total_distance " +
            "FROM route_points WHERE route_id = #{routeId} AND deleted = 0")
    @Results({
        @Result(property = "minAltitude", column = "min_altitude"),
        @Result(property = "maxAltitude", column = "max_altitude"),
        @Result(property = "maxSpeed", column = "max_speed"),
        @Result(property = "avgSpeed", column = "avg_speed"),
        @Result(property = "totalDistance", column = "total_distance")
    })
    PointStatistics getPointStatistics(@Param("routeId") Long routeId);

    /**
     * Inner class for elevation profile
     */
    class ElevationPoint {
        private Integer pointOrder;
        private Double distanceFromStart;
        private Double altitude;
        private Double elevationGain;

        // Getters and setters
        public Integer getPointOrder() { return pointOrder; }
        public void setPointOrder(Integer pointOrder) { this.pointOrder = pointOrder; }
        public Double getDistanceFromStart() { return distanceFromStart; }
        public void setDistanceFromStart(Double distanceFromStart) { this.distanceFromStart = distanceFromStart; }
        public Double getAltitude() { return altitude; }
        public void setAltitude(Double altitude) { this.altitude = altitude; }
        public Double getElevationGain() { return elevationGain; }
        public void setElevationGain(Double elevationGain) { this.elevationGain = elevationGain; }
    }

    /**
     * Inner class for speed profile
     */
    class SpeedPoint {
        private Integer pointOrder;
        private Double distanceFromStart;
        private Double speed;
        private LocalDateTime timestamp;

        // Getters and setters
        public Integer getPointOrder() { return pointOrder; }
        public void setPointOrder(Integer pointOrder) { this.pointOrder = pointOrder; }
        public Double getDistanceFromStart() { return distanceFromStart; }
        public void setDistanceFromStart(Double distanceFromStart) { this.distanceFromStart = distanceFromStart; }
        public Double getSpeed() { return speed; }
        public void setSpeed(Double speed) { this.speed = speed; }
        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    }

    /**
     * Inner class for heart rate profile
     */
    class HeartRatePoint {
        private Integer pointOrder;
        private Double distanceFromStart;
        private Integer heartRate;
        private LocalDateTime timestamp;

        // Getters and setters
        public Integer getPointOrder() { return pointOrder; }
        public void setPointOrder(Integer pointOrder) { this.pointOrder = pointOrder; }
        public Double getDistanceFromStart() { return distanceFromStart; }
        public void setDistanceFromStart(Double distanceFromStart) { this.distanceFromStart = distanceFromStart; }
        public Integer getHeartRate() { return heartRate; }
        public void setHeartRate(Integer heartRate) { this.heartRate = heartRate; }
        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    }

    /**
     * Inner class for point statistics
     */
    class PointStatistics {
        private Double minAltitude;
        private Double maxAltitude;
        private Double maxSpeed;
        private Double avgSpeed;
        private Double totalDistance;

        // Getters and setters
        public Double getMinAltitude() { return minAltitude; }
        public void setMinAltitude(Double minAltitude) { this.minAltitude = minAltitude; }
        public Double getMaxAltitude() { return maxAltitude; }
        public void setMaxAltitude(Double maxAltitude) { this.maxAltitude = maxAltitude; }
        public Double getMaxSpeed() { return maxSpeed; }
        public void setMaxSpeed(Double maxSpeed) { this.maxSpeed = maxSpeed; }
        public Double getAvgSpeed() { return avgSpeed; }
        public void setAvgSpeed(Double avgSpeed) { this.avgSpeed = avgSpeed; }
        public Double getTotalDistance() { return totalDistance; }
        public void setTotalDistance(Double totalDistance) { this.totalDistance = totalDistance; }
    }
}