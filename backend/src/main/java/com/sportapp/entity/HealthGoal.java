package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Health goal entity representing user's health targets and objectives
 */
@TableName("health_goals")
public class HealthGoal {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("goal_type")
    private String goalType; // weight_loss, weight_gain, blood_pressure, heart_rate, sleep, custom

    @TableField("title")
    private String title;

    @TableField("description")
    private String description;

    @TableField("target_value")
    private BigDecimal targetValue; // Target numeric value

    @TableField("target_value_secondary")
    private BigDecimal targetValueSecondary; // For dual-value goals like BP

    @TableField("current_value")
    private BigDecimal currentValue; // Current progress value

    @TableField("current_value_secondary")
    private BigDecimal currentValueSecondary; // Current secondary value

    @TableField("unit")
    private String unit; // kg, lbs, mmHg, bpm, hours, etc.

    @TableField("start_date")
    private LocalDate startDate;

    @TableField("target_date")
    private LocalDate targetDate;

    @TableField("status")
    private String status; // active, completed, paused, cancelled

    @TableField("priority")
    private Integer priority; // 1-5 scale, 1 being highest priority

    @TableField("reminder_frequency")
    private String reminderFrequency; // daily, weekly, monthly, none

    @TableField("reminder_time")
    private String reminderTime; // HH:mm format

    @TableField("milestone_values")
    private String milestoneValues; // JSON array of milestone values

    @TableField("achieved_milestones")
    private String achievedMilestones; // JSON array of achieved milestone dates

    @TableField("notes")
    private String notes;

    @TableField("is_public")
    private Boolean isPublic; // Allow sharing with healthcare providers

    @TableField("completion_percentage")
    private BigDecimal completionPercentage;

    @TableField("last_updated_value")
    private LocalDateTime lastUpdatedValue; // When progress was last updated

    @TableField("completed_at")
    private LocalDateTime completedAt;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public HealthGoal() {}

    // Constructor for basic goals
    public HealthGoal(Long userId, String goalType, String title, String description,
                     BigDecimal targetValue, String unit, LocalDate targetDate) {
        this.userId = userId;
        this.goalType = goalType;
        this.title = title;
        this.description = description;
        this.targetValue = targetValue;
        this.unit = unit;
        this.startDate = LocalDate.now();
        this.targetDate = targetDate;
        this.status = "active";
        this.priority = 3; // Default medium priority
        this.reminderFrequency = "weekly";
        this.completionPercentage = BigDecimal.ZERO;
        this.isPublic = false;
    }

    // Constructor for dual-value goals (blood pressure)
    public HealthGoal(Long userId, String goalType, String title, String description,
                     BigDecimal targetValue, BigDecimal targetValueSecondary, String unit, LocalDate targetDate) {
        this(userId, goalType, title, description, targetValue, unit, targetDate);
        this.targetValueSecondary = targetValueSecondary;
    }

    // Constructor for custom goals with priorities
    public HealthGoal(Long userId, String title, String description, BigDecimal targetValue,
                     String unit, LocalDate targetDate, Integer priority, String reminderFrequency) {
        this(userId, "custom", title, description, targetValue, unit, targetDate);
        this.priority = priority;
        this.reminderFrequency = reminderFrequency;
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

    public String getGoalType() {
        return goalType;
    }

    public void setGoalType(String goalType) {
        this.goalType = goalType;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getTargetValue() {
        return targetValue;
    }

    public void setTargetValue(BigDecimal targetValue) {
        this.targetValue = targetValue;
    }

    public BigDecimal getTargetValueSecondary() {
        return targetValueSecondary;
    }

    public void setTargetValueSecondary(BigDecimal targetValueSecondary) {
        this.targetValueSecondary = targetValueSecondary;
    }

    public BigDecimal getCurrentValue() {
        return currentValue;
    }

    public void setCurrentValue(BigDecimal currentValue) {
        this.currentValue = currentValue;
    }

    public BigDecimal getCurrentValueSecondary() {
        return currentValueSecondary;
    }

    public void setCurrentValueSecondary(BigDecimal currentValueSecondary) {
        this.currentValueSecondary = currentValueSecondary;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getTargetDate() {
        return targetDate;
    }

    public void setTargetDate(LocalDate targetDate) {
        this.targetDate = targetDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getPriority() {
        return priority;
    }

    public void setPriority(Integer priority) {
        this.priority = priority;
    }

    public String getReminderFrequency() {
        return reminderFrequency;
    }

    public void setReminderFrequency(String reminderFrequency) {
        this.reminderFrequency = reminderFrequency;
    }

    public String getReminderTime() {
        return reminderTime;
    }

    public void setReminderTime(String reminderTime) {
        this.reminderTime = reminderTime;
    }

    public String getMilestoneValues() {
        return milestoneValues;
    }

    public void setMilestoneValues(String milestoneValues) {
        this.milestoneValues = milestoneValues;
    }

    public String getAchievedMilestones() {
        return achievedMilestones;
    }

    public void setAchievedMilestones(String achievedMilestones) {
        this.achievedMilestones = achievedMilestones;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Boolean getIsPublic() {
        return isPublic;
    }

    public void setIsPublic(Boolean isPublic) {
        this.isPublic = isPublic;
    }

    public BigDecimal getCompletionPercentage() {
        return completionPercentage;
    }

    public void setCompletionPercentage(BigDecimal completionPercentage) {
        this.completionPercentage = completionPercentage;
    }

    public LocalDateTime getLastUpdatedValue() {
        return lastUpdatedValue;
    }

    public void setLastUpdatedValue(LocalDateTime lastUpdatedValue) {
        this.lastUpdatedValue = lastUpdatedValue;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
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
        return "HealthGoal{" +
                "id=" + id +
                ", userId=" + userId +
                ", goalType='" + goalType + '\'' +
                ", title='" + title + '\'' +
                ", description='" + description + '\'' +
                ", targetValue=" + targetValue +
                ", targetValueSecondary=" + targetValueSecondary +
                ", currentValue=" + currentValue +
                ", currentValueSecondary=" + currentValueSecondary +
                ", unit='" + unit + '\'' +
                ", startDate=" + startDate +
                ", targetDate=" + targetDate +
                ", status='" + status + '\'' +
                ", priority=" + priority +
                ", completionPercentage=" + completionPercentage +
                ", lastUpdatedValue=" + lastUpdatedValue +
                ", completedAt=" + completedAt +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}