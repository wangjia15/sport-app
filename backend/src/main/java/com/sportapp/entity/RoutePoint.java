package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Route point entity representing a waypoint in a recorded route
 */
@TableName("route_points")
public class RoutePoint {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("route_id")
    private Long routeId;

    @TableField("point_order")
    private Integer pointOrder; // Order of this point in the route (0-based)

    @TableField("latitude")
    private BigDecimal latitude; // Decimal degrees, precision to ~1cm

    @TableField("longitude")
    private BigDecimal longitude; // Decimal degrees, precision to ~1cm

    @TableField("altitude")
    private BigDecimal altitude; // Meters above sea level

    @TableField("accuracy")
    private BigDecimal accuracy; // GPS accuracy in meters

    @TableField("speed")
    private BigDecimal speed; // Speed at this point in meters per second

    @TableField("heading")
    private BigDecimal heading; // Direction of travel in degrees (0-360)

    @TableField("timestamp")
    private LocalDateTime timestamp; // When this point was recorded

    @TableField("distance_from_start")
    private BigDecimal distanceFromStart; // Cumulative distance from route start in meters

    @TableField("elevation_gain")
    private BigDecimal elevationGain; // Cumulative elevation gain from start in meters

    @TableField("heart_rate")
    private Integer heartRate; // Optional heart rate at this point

    @TableField("cadence")
    private Integer cadence; // Optional cadence (steps/minute)

    @TableField("is_compressed")
    private Boolean isCompressed; // Whether this point is from compression algorithm

    @TableField("is_waypoint")
    private Boolean isWaypoint; // Whether this is a user-marked waypoint

    @TableField("waypoint_name")
    private String waypointName; // Optional name for waypoints

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public RoutePoint() {}

    // Constructor for basic GPS point
    public RoutePoint(Long routeId, Integer pointOrder, BigDecimal latitude, BigDecimal longitude,
                     BigDecimal altitude, LocalDateTime timestamp) {
        this.routeId = routeId;
        this.pointOrder = pointOrder;
        this.latitude = latitude;
        this.longitude = longitude;
        this.altitude = altitude;
        this.timestamp = timestamp;
        this.isCompressed = false;
        this.isWaypoint = false;
    }

    // Constructor for detailed route point
    public RoutePoint(Long routeId, Integer pointOrder, BigDecimal latitude, BigDecimal longitude,
                     BigDecimal altitude, BigDecimal accuracy, BigDecimal speed, BigDecimal heading,
                     LocalDateTime timestamp, BigDecimal distanceFromStart) {
        this.routeId = routeId;
        this.pointOrder = pointOrder;
        this.latitude = latitude;
        this.longitude = longitude;
        this.altitude = altitude;
        this.accuracy = accuracy;
        this.speed = speed;
        this.heading = heading;
        this.timestamp = timestamp;
        this.distanceFromStart = distanceFromStart;
        this.isCompressed = false;
        this.isWaypoint = false;
    }

    // Constructor for waypoint
    public RoutePoint(Long routeId, Integer pointOrder, BigDecimal latitude, BigDecimal longitude,
                     BigDecimal altitude, LocalDateTime timestamp, String waypointName) {
        this.routeId = routeId;
        this.pointOrder = pointOrder;
        this.latitude = latitude;
        this.longitude = longitude;
        this.altitude = altitude;
        this.timestamp = timestamp;
        this.waypointName = waypointName;
        this.isCompressed = false;
        this.isWaypoint = true;
    }

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getRouteId() {
        return routeId;
    }

    public void setRouteId(Long routeId) {
        this.routeId = routeId;
    }

    public Integer getPointOrder() {
        return pointOrder;
    }

    public void setPointOrder(Integer pointOrder) {
        this.pointOrder = pointOrder;
    }

    public BigDecimal getLatitude() {
        return latitude;
    }

    public void setLatitude(BigDecimal latitude) {
        this.latitude = latitude;
    }

    public BigDecimal getLongitude() {
        return longitude;
    }

    public void setLongitude(BigDecimal longitude) {
        this.longitude = longitude;
    }

    public BigDecimal getAltitude() {
        return altitude;
    }

    public void setAltitude(BigDecimal altitude) {
        this.altitude = altitude;
    }

    public BigDecimal getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(BigDecimal accuracy) {
        this.accuracy = accuracy;
    }

    public BigDecimal getSpeed() {
        return speed;
    }

    public void setSpeed(BigDecimal speed) {
        this.speed = speed;
    }

    public BigDecimal getHeading() {
        return heading;
    }

    public void setHeading(BigDecimal heading) {
        this.heading = heading;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public BigDecimal getDistanceFromStart() {
        return distanceFromStart;
    }

    public void setDistanceFromStart(BigDecimal distanceFromStart) {
        this.distanceFromStart = distanceFromStart;
    }

    public BigDecimal getElevationGain() {
        return elevationGain;
    }

    public void setElevationGain(BigDecimal elevationGain) {
        this.elevationGain = elevationGain;
    }

    public Integer getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public Integer getCadence() {
        return cadence;
    }

    public void setCadence(Integer cadence) {
        this.cadence = cadence;
    }

    public Boolean getIsCompressed() {
        return isCompressed;
    }

    public void setIsCompressed(Boolean isCompressed) {
        this.isCompressed = isCompressed;
    }

    public Boolean getIsWaypoint() {
        return isWaypoint;
    }

    public void setIsWaypoint(Boolean isWaypoint) {
        this.isWaypoint = isWaypoint;
    }

    public String getWaypointName() {
        return waypointName;
    }

    public void setWaypointName(String waypointName) {
        this.waypointName = waypointName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Integer getDeleted() {
        return deleted;
    }

    public void setDeleted(Integer deleted) {
        this.deleted = deleted;
    }

    /**
     * Helper method to check if this point has valid GPS coordinates
     */
    public boolean hasValidCoordinates() {
        return latitude != null && longitude != null &&
               latitude.compareTo(BigDecimal.valueOf(-90)) >= 0 &&
               latitude.compareTo(BigDecimal.valueOf(90)) <= 0 &&
               longitude.compareTo(BigDecimal.valueOf(-180)) >= 0 &&
               longitude.compareTo(BigDecimal.valueOf(180)) <= 0;
    }

    /**
     * Helper method to check if this point has good GPS accuracy
     * @param threshold accuracy threshold in meters
     */
    public boolean hasGoodAccuracy(double threshold) {
        return accuracy != null && accuracy.doubleValue() <= threshold;
    }

    /**
     * Helper method to check if this is a significant elevation change
     * @param threshold elevation change threshold in meters
     */
    public boolean hasSignificantElevationChange(BigDecimal previousAltitude, double threshold) {
        if (altitude == null || previousAltitude == null) {
            return false;
        }
        return altitude.subtract(previousAltitude).abs().doubleValue() >= threshold;
    }

    @Override
    public String toString() {
        return "RoutePoint{" +
                "id=" + id +
                ", routeId=" + routeId +
                ", pointOrder=" + pointOrder +
                ", latitude=" + latitude +
                ", longitude=" + longitude +
                ", altitude=" + altitude +
                ", accuracy=" + accuracy +
                ", speed=" + speed +
                ", heading=" + heading +
                ", timestamp=" + timestamp +
                ", distanceFromStart=" + distanceFromStart +
                ", elevationGain=" + elevationGain +
                ", heartRate=" + heartRate +
                ", cadence=" + cadence +
                ", isCompressed=" + isCompressed +
                ", isWaypoint=" + isWaypoint +
                ", waypointName='" + waypointName + '\'' +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}