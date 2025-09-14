package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Health metric entity representing various health measurements
 * Supports weight, blood pressure, heart rate, sleep, body measurements, and custom metrics
 */
@TableName("health_metrics")
public class HealthMetric {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("metric_type")
    private String metricType; // weight, blood_pressure, heart_rate, sleep, body_measurement, custom

    @TableField("metric_name")
    private String metricName; // For custom metrics or specific metric names

    @TableField("value")
    private BigDecimal value; // Primary value (weight, systolic BP, resting HR, sleep hours, etc.)

    @TableField("value_secondary")
    private BigDecimal valueSecondary; // Secondary value (diastolic BP, max HR, etc.)

    @TableField("unit")
    private String unit; // kg, lbs, mmHg, bpm, hours, percentage, etc.

    @TableField("recorded_at")
    private LocalDateTime recordedAt; // When the measurement was taken

    @TableField("notes")
    private String notes; // Additional notes about the measurement

    @TableField("device_source")
    private String deviceSource; // manual, fitbit, apple_watch, etc.

    @TableField("quality_rating")
    private Integer qualityRating; // 1-5 scale for sleep quality, measurement confidence, etc.

    @TableField("context")
    private String context; // JSON string for additional context (conditions, time of day, etc.)

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public HealthMetric() {}

    // Constructor for basic metrics (weight, heart rate, etc.)
    public HealthMetric(Long userId, String metricType, BigDecimal value, String unit, LocalDateTime recordedAt) {
        this.userId = userId;
        this.metricType = metricType;
        this.value = value;
        this.unit = unit;
        this.recordedAt = recordedAt;
        this.deviceSource = "manual";
    }

    // Constructor for dual-value metrics (blood pressure)
    public HealthMetric(Long userId, String metricType, BigDecimal value, BigDecimal valueSecondary,
                       String unit, LocalDateTime recordedAt) {
        this(userId, metricType, value, unit, recordedAt);
        this.valueSecondary = valueSecondary;
    }

    // Constructor for custom metrics
    public HealthMetric(Long userId, String metricName, BigDecimal value, String unit,
                       LocalDateTime recordedAt, String notes) {
        this.userId = userId;
        this.metricType = "custom";
        this.metricName = metricName;
        this.value = value;
        this.unit = unit;
        this.recordedAt = recordedAt;
        this.notes = notes;
        this.deviceSource = "manual";
    }

    // Constructor for quality-rated metrics (sleep)
    public HealthMetric(Long userId, String metricType, BigDecimal value, String unit,
                       LocalDateTime recordedAt, Integer qualityRating, String notes) {
        this(userId, metricType, value, unit, recordedAt);
        this.qualityRating = qualityRating;
        this.notes = notes;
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

    public String getMetricType() {
        return metricType;
    }

    public void setMetricType(String metricType) {
        this.metricType = metricType;
    }

    public String getMetricName() {
        return metricName;
    }

    public void setMetricName(String metricName) {
        this.metricName = metricName;
    }

    public BigDecimal getValue() {
        return value;
    }

    public void setValue(BigDecimal value) {
        this.value = value;
    }

    public BigDecimal getValueSecondary() {
        return valueSecondary;
    }

    public void setValueSecondary(BigDecimal valueSecondary) {
        this.valueSecondary = valueSecondary;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getDeviceSource() {
        return deviceSource;
    }

    public void setDeviceSource(String deviceSource) {
        this.deviceSource = deviceSource;
    }

    public Integer getQualityRating() {
        return qualityRating;
    }

    public void setQualityRating(Integer qualityRating) {
        this.qualityRating = qualityRating;
    }

    public String getContext() {
        return context;
    }

    public void setContext(String context) {
        this.context = context;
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

    @Override
    public String toString() {
        return "HealthMetric{" +
                "id=" + id +
                ", userId=" + userId +
                ", metricType='" + metricType + '\'' +
                ", metricName='" + metricName + '\'' +
                ", value=" + value +
                ", valueSecondary=" + valueSecondary +
                ", unit='" + unit + '\'' +
                ", recordedAt=" + recordedAt +
                ", notes='" + notes + '\'' +
                ", deviceSource='" + deviceSource + '\'' +
                ", qualityRating=" + qualityRating +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}