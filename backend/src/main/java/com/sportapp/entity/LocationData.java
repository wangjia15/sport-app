package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Location data entity representing a single GPS point with spatial data support
 */
@TableName("location_data")
public class LocationData {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("exercise_session_id")
    private Long exerciseSessionId;

    @TableField("latitude")
    private BigDecimal latitude; // Decimal degrees, precision to ~1cm

    @TableField("longitude")
    private BigDecimal longitude; // Decimal degrees, precision to ~1cm

    @TableField("altitude")
    private BigDecimal altitude; // Meters above sea level

    @TableField("accuracy")
    private BigDecimal accuracy; // GPS accuracy in meters

    @TableField("speed")
    private BigDecimal speed; // Speed in meters per second

    @TableField("heading")
    private BigDecimal heading; // Direction of travel in degrees (0-360)

    @TableField("timestamp")
    private LocalDateTime timestamp; // When this location was recorded

    @TableField("heart_rate")
    private Integer heartRate; // Optional heart rate at this location

    @TableField("is_encrypted")
    private Boolean isEncrypted; // Whether coordinates are encrypted for privacy

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public LocationData() {}

    // Constructor for real-time tracking
    public LocationData(Long userId, Long exerciseSessionId, BigDecimal latitude, BigDecimal longitude,
                       BigDecimal altitude, BigDecimal accuracy, LocalDateTime timestamp) {
        this.userId = userId;
        this.exerciseSessionId = exerciseSessionId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.altitude = altitude;
        this.accuracy = accuracy;
        this.timestamp = timestamp;
        this.isEncrypted = false;
    }

    // Constructor with all location data
    public LocationData(Long userId, Long exerciseSessionId, BigDecimal latitude, BigDecimal longitude,
                       BigDecimal altitude, BigDecimal accuracy, BigDecimal speed, BigDecimal heading,
                       LocalDateTime timestamp, Integer heartRate) {
        this.userId = userId;
        this.exerciseSessionId = exerciseSessionId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.altitude = altitude;
        this.accuracy = accuracy;
        this.speed = speed;
        this.heading = heading;
        this.timestamp = timestamp;
        this.heartRate = heartRate;
        this.isEncrypted = false;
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

    public Integer getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public Boolean getIsEncrypted() {
        return isEncrypted;
    }

    public void setIsEncrypted(Boolean isEncrypted) {
        this.isEncrypted = isEncrypted;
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
     * Helper method to check if this location point has valid GPS coordinates
     */
    public boolean hasValidCoordinates() {
        return latitude != null && longitude != null &&
               latitude.compareTo(BigDecimal.valueOf(-90)) >= 0 &&
               latitude.compareTo(BigDecimal.valueOf(90)) <= 0 &&
               longitude.compareTo(BigDecimal.valueOf(-180)) >= 0 &&
               longitude.compareTo(BigDecimal.valueOf(180)) <= 0;
    }

    /**
     * Helper method to check if this location has good GPS accuracy
     * @param threshold accuracy threshold in meters
     */
    public boolean hasGoodAccuracy(double threshold) {
        return accuracy != null && accuracy.doubleValue() <= threshold;
    }

    @Override
    public String toString() {
        return "LocationData{" +
                "id=" + id +
                ", userId=" + userId +
                ", exerciseSessionId=" + exerciseSessionId +
                ", latitude=" + latitude +
                ", longitude=" + longitude +
                ", altitude=" + altitude +
                ", accuracy=" + accuracy +
                ", speed=" + speed +
                ", heading=" + heading +
                ", timestamp=" + timestamp +
                ", heartRate=" + heartRate +
                ", isEncrypted=" + isEncrypted +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}