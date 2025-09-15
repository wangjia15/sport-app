package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Route entity representing a recorded GPS route with relationship to ExerciseSession
 */
@TableName("routes")
public class Route {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("exercise_session_id")
    private Long exerciseSessionId; // Link to exercise session from Issue #5

    @TableField("name")
    private String name; // User-defined route name

    @TableField("description")
    private String description; // Optional route description

    @TableField("start_time")
    private LocalDateTime startTime; // When route recording started

    @TableField("end_time")
    private LocalDateTime endTime; // When route recording ended

    @TableField("total_distance")
    private BigDecimal totalDistance; // Total distance in meters

    @TableField("total_duration")
    private Integer totalDuration; // Duration in seconds

    @TableField("total_elevation_gain")
    private BigDecimal totalElevationGain; // Total elevation gain in meters

    @TableField("total_elevation_loss")
    private BigDecimal totalElevationLoss; // Total elevation loss in meters

    @TableField("max_speed")
    private BigDecimal maxSpeed; // Maximum speed in meters per second

    @TableField("avg_speed")
    private BigDecimal avgSpeed; // Average speed in meters per second

    @TableField("min_altitude")
    private BigDecimal minAltitude; // Minimum altitude in meters

    @TableField("max_altitude")
    private BigDecimal maxAltitude; // Maximum altitude in meters

    @TableField("start_latitude")
    private BigDecimal startLatitude; // Starting point latitude

    @TableField("start_longitude")
    private BigDecimal startLongitude; // Starting point longitude

    @TableField("end_latitude")
    private BigDecimal endLatitude; // Ending point latitude

    @TableField("end_longitude")
    private BigDecimal endLongitude; // Ending point longitude

    @TableField("total_points")
    private Integer totalPoints; // Number of GPS points in route

    @TableField("compressed_points")
    private Integer compressedPoints; // Number of points after compression

    @TableField("compression_ratio")
    private BigDecimal compressionRatio; // Compression ratio (0.0-1.0)

    @TableField("is_public")
    private Boolean isPublic; // Whether route is visible to other users

    @TableField("is_favorite")
    private Boolean isFavorite; // Whether user marked as favorite

    @TableField("privacy_level")
    private String privacyLevel; // public, friends_only, private

    @TableField("tags")
    private String tags; // Comma-separated tags (running, cycling, hiking, etc.)

    @TableField("weather_conditions")
    private String weatherConditions; // Weather during route recording

    @TableField("surface_type")
    private String surfaceType; // road, trail, track, mixed

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public Route() {}

    // Constructor for starting a new route
    public Route(Long userId, Long exerciseSessionId, String name, LocalDateTime startTime,
                BigDecimal startLatitude, BigDecimal startLongitude) {
        this.userId = userId;
        this.exerciseSessionId = exerciseSessionId;
        this.name = name;
        this.startTime = startTime;
        this.startLatitude = startLatitude;
        this.startLongitude = startLongitude;
        this.totalDistance = BigDecimal.ZERO;
        this.totalElevationGain = BigDecimal.ZERO;
        this.totalElevationLoss = BigDecimal.ZERO;
        this.totalPoints = 0;
        this.compressedPoints = 0;
        this.isPublic = false;
        this.isFavorite = false;
        this.privacyLevel = "private";
    }

    // Constructor for completed route
    public Route(Long userId, Long exerciseSessionId, String name, LocalDateTime startTime, LocalDateTime endTime,
                BigDecimal totalDistance, Integer totalDuration, BigDecimal totalElevationGain,
                BigDecimal startLatitude, BigDecimal startLongitude, BigDecimal endLatitude, BigDecimal endLongitude) {
        this.userId = userId;
        this.exerciseSessionId = exerciseSessionId;
        this.name = name;
        this.startTime = startTime;
        this.endTime = endTime;
        this.totalDistance = totalDistance;
        this.totalDuration = totalDuration;
        this.totalElevationGain = totalElevationGain;
        this.startLatitude = startLatitude;
        this.startLongitude = startLongitude;
        this.endLatitude = endLatitude;
        this.endLongitude = endLongitude;
        this.isPublic = false;
        this.isFavorite = false;
        this.privacyLevel = "private";
    }

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getExerciseSessionId() {
        return exerciseSessionId;
    }

    public void setExerciseSessionId(Long exerciseSessionId) {
        this.exerciseSessionId = exerciseSessionId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public BigDecimal getTotalDistance() {
        return totalDistance;
    }

    public void setTotalDistance(BigDecimal totalDistance) {
        this.totalDistance = totalDistance;
    }

    public Integer getTotalDuration() {
        return totalDuration;
    }

    public void setTotalDuration(Integer totalDuration) {
        this.totalDuration = totalDuration;
    }

    public BigDecimal getTotalElevationGain() {
        return totalElevationGain;
    }

    public void setTotalElevationGain(BigDecimal totalElevationGain) {
        this.totalElevationGain = totalElevationGain;
    }

    public BigDecimal getTotalElevationLoss() {
        return totalElevationLoss;
    }

    public void setTotalElevationLoss(BigDecimal totalElevationLoss) {
        this.totalElevationLoss = totalElevationLoss;
    }

    public BigDecimal getMaxSpeed() {
        return maxSpeed;
    }

    public void setMaxSpeed(BigDecimal maxSpeed) {
        this.maxSpeed = maxSpeed;
    }

    public BigDecimal getAvgSpeed() {
        return avgSpeed;
    }

    public void setAvgSpeed(BigDecimal avgSpeed) {
        this.avgSpeed = avgSpeed;
    }

    public BigDecimal getMinAltitude() {
        return minAltitude;
    }

    public void setMinAltitude(BigDecimal minAltitude) {
        this.minAltitude = minAltitude;
    }

    public BigDecimal getMaxAltitude() {
        return maxAltitude;
    }

    public void setMaxAltitude(BigDecimal maxAltitude) {
        this.maxAltitude = maxAltitude;
    }

    public BigDecimal getStartLatitude() {
        return startLatitude;
    }

    public void setStartLatitude(BigDecimal startLatitude) {
        this.startLatitude = startLatitude;
    }

    public BigDecimal getStartLongitude() {
        return startLongitude;
    }

    public void setStartLongitude(BigDecimal startLongitude) {
        this.startLongitude = startLongitude;
    }

    public BigDecimal getEndLatitude() {
        return endLatitude;
    }

    public void setEndLatitude(BigDecimal endLatitude) {
        this.endLatitude = endLatitude;
    }

    public BigDecimal getEndLongitude() {
        return endLongitude;
    }

    public void setEndLongitude(BigDecimal endLongitude) {
        this.endLongitude = endLongitude;
    }

    public Integer getTotalPoints() {
        return totalPoints;
    }

    public void setTotalPoints(Integer totalPoints) {
        this.totalPoints = totalPoints;
    }

    public Integer getCompressedPoints() {
        return compressedPoints;
    }

    public void setCompressedPoints(Integer compressedPoints) {
        this.compressedPoints = compressedPoints;
    }

    public BigDecimal getCompressionRatio() {
        return compressionRatio;
    }

    public void setCompressionRatio(BigDecimal compressionRatio) {
        this.compressionRatio = compressionRatio;
    }

    public Boolean getIsPublic() {
        return isPublic;
    }

    public void setIsPublic(Boolean isPublic) {
        this.isPublic = isPublic;
    }

    public Boolean getIsFavorite() {
        return isFavorite;
    }

    public void setIsFavorite(Boolean isFavorite) {
        this.isFavorite = isFavorite;
    }

    public String getPrivacyLevel() {
        return privacyLevel;
    }

    public void setPrivacyLevel(String privacyLevel) {
        this.privacyLevel = privacyLevel;
    }

    public String getTags() {
        return tags;
    }

    public void setTags(String tags) {
        this.tags = tags;
    }

    public String getWeatherConditions() {
        return weatherConditions;
    }

    public void setWeatherConditions(String weatherConditions) {
        this.weatherConditions = weatherConditions;
    }

    public String getSurfaceType() {
        return surfaceType;
    }

    public void setSurfaceType(String surfaceType) {
        this.surfaceType = surfaceType;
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
     * Calculate route duration in seconds
     */
    public Integer calculateDuration() {
        if (startTime != null && endTime != null) {
            return (int) java.time.Duration.between(startTime, endTime).getSeconds();
        }
        return null;
    }

    /**
     * Calculate average speed in meters per second
     */
    public BigDecimal calculateAverageSpeed() {
        if (totalDistance != null && totalDuration != null && totalDuration > 0) {
            return totalDistance.divide(BigDecimal.valueOf(totalDuration), 2, BigDecimal.ROUND_HALF_UP);
        }
        return null;
    }

    /**
     * Check if route is completed
     */
    public boolean isCompleted() {
        return endTime != null;
    }

    /**
     * Check if route is currently recording
     */
    public boolean isRecording() {
        return startTime != null && endTime == null;
    }

    /**
     * Get route difficulty based on elevation gain and distance
     */
    public String getDifficulty() {
        if (totalDistance == null || totalElevationGain == null) {
            return "unknown";
        }

        double distance = totalDistance.doubleValue() / 1000; // Convert to km
        double elevation = totalElevationGain.doubleValue();

        // Simple difficulty calculation: elevation gain per km
        double elevationPerKm = distance > 0 ? elevation / distance : 0;

        if (elevationPerKm < 10) return "easy";
        if (elevationPerKm < 30) return "moderate";
        if (elevationPerKm < 60) return "hard";
        return "extreme";
    }

    @Override
    public String toString() {
        return "Route{" +
                "id=" + id +
                ", userId=" + userId +
                ", exerciseSessionId=" + exerciseSessionId +
                ", name='" + name + '\'' +
                ", description='" + description + '\'' +
                ", startTime=" + startTime +
                ", endTime=" + endTime +
                ", totalDistance=" + totalDistance +
                ", totalDuration=" + totalDuration +
                ", totalElevationGain=" + totalElevationGain +
                ", totalElevationLoss=" + totalElevationLoss +
                ", maxSpeed=" + maxSpeed +
                ", avgSpeed=" + avgSpeed +
                ", minAltitude=" + minAltitude +
                ", maxAltitude=" + maxAltitude +
                ", startLatitude=" + startLatitude +
                ", startLongitude=" + startLongitude +
                ", endLatitude=" + endLatitude +
                ", endLongitude=" + endLongitude +
                ", totalPoints=" + totalPoints +
                ", compressedPoints=" + compressedPoints +
                ", compressionRatio=" + compressionRatio +
                ", isPublic=" + isPublic +
                ", isFavorite=" + isFavorite +
                ", privacyLevel='" + privacyLevel + '\'' +
                ", tags='" + tags + '\'' +
                ", weatherConditions='" + weatherConditions + '\'' +
                ", surfaceType='" + surfaceType + '\'' +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}