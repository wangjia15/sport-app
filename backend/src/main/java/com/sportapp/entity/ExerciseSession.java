package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.LocalDateTime;

/**
 * Exercise session entity representing a workout session
 */
@TableName("exercise_sessions")
public class ExerciseSession {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("name")
    private String name; // session name like "Morning Workout", "Leg Day"

    @TableField("session_date")
    private LocalDateTime sessionDate;

    @TableField("duration_minutes")
    private Integer durationMinutes;

    @TableField("location")
    private String location; // gym name, "home", outdoor location

    @TableField("notes")
    private String notes; // user notes about the session

    @TableField("status")
    private String status; // planned, in_progress, completed, cancelled

    @TableField("total_calories_burned")
    private Integer totalCaloriesBurned;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public ExerciseSession() {}

    // Constructor for creating new session
    public ExerciseSession(Long userId, String name, LocalDateTime sessionDate, String location) {
        this.userId = userId;
        this.name = name;
        this.sessionDate = sessionDate;
        this.location = location;
        this.status = "planned";
        this.durationMinutes = 0;
        this.totalCaloriesBurned = 0;
    }

    // Constructor for completed session
    public ExerciseSession(Long userId, String name, LocalDateTime sessionDate, Integer durationMinutes,
                          String location, String notes, Integer totalCaloriesBurned) {
        this.userId = userId;
        this.name = name;
        this.sessionDate = sessionDate;
        this.durationMinutes = durationMinutes;
        this.location = location;
        this.notes = notes;
        this.totalCaloriesBurned = totalCaloriesBurned;
        this.status = "completed";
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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public LocalDateTime getSessionDate() {
        return sessionDate;
    }

    public void setSessionDate(LocalDateTime sessionDate) {
        this.sessionDate = sessionDate;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getTotalCaloriesBurned() {
        return totalCaloriesBurned;
    }

    public void setTotalCaloriesBurned(Integer totalCaloriesBurned) {
        this.totalCaloriesBurned = totalCaloriesBurned;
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
        return "ExerciseSession{" +
                "id=" + id +
                ", userId=" + userId +
                ", name='" + name + '\'' +
                ", sessionDate=" + sessionDate +
                ", durationMinutes=" + durationMinutes +
                ", location='" + location + '\'' +
                ", notes='" + notes + '\'' +
                ", status='" + status + '\'' +
                ", totalCaloriesBurned=" + totalCaloriesBurned +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}