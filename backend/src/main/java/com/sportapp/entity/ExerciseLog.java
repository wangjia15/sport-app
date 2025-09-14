package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.LocalDateTime;

/**
 * Exercise log entity representing individual exercises performed within a session
 */
@TableName("exercise_logs")
public class ExerciseLog {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("session_id")
    private Long sessionId;

    @TableField("exercise_type_id")
    private Long exerciseTypeId;

    @TableField("order_in_session")
    private Integer orderInSession; // sequence order within the session

    // Strength training fields
    @TableField("sets")
    private Integer sets;

    @TableField("reps_per_set")
    private String repsPerSet; // JSON array as string for variable reps like [12, 10, 8]

    @TableField("weight_kg")
    private String weightKg; // JSON array as string for variable weights like [50, 55, 60]

    @TableField("rest_seconds")
    private Integer restSeconds; // rest time between sets

    // Cardio fields
    @TableField("duration_minutes")
    private Integer durationMinutes;

    @TableField("distance_km")
    private Double distanceKm;

    @TableField("calories_burned")
    private Integer caloriesBurned;

    @TableField("average_heart_rate")
    private Integer averageHeartRate;

    @TableField("max_heart_rate")
    private Integer maxHeartRate;

    // General fields
    @TableField("notes")
    private String notes; // exercise-specific notes

    @TableField("perceived_exertion")
    private Integer perceivedExertion; // 1-10 scale (RPE)

    @TableField("completed")
    private Boolean completed; // whether this exercise was completed as planned

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public ExerciseLog() {}

    // Constructor for strength training
    public ExerciseLog(Long sessionId, Long exerciseTypeId, Integer orderInSession,
                      Integer sets, String repsPerSet, String weightKg, Integer restSeconds) {
        this.sessionId = sessionId;
        this.exerciseTypeId = exerciseTypeId;
        this.orderInSession = orderInSession;
        this.sets = sets;
        this.repsPerSet = repsPerSet;
        this.weightKg = weightKg;
        this.restSeconds = restSeconds;
        this.completed = true;
    }

    // Constructor for cardio
    public ExerciseLog(Long sessionId, Long exerciseTypeId, Integer orderInSession,
                      Integer durationMinutes, Double distanceKm, Integer caloriesBurned) {
        this.sessionId = sessionId;
        this.exerciseTypeId = exerciseTypeId;
        this.orderInSession = orderInSession;
        this.durationMinutes = durationMinutes;
        this.distanceKm = distanceKm;
        this.caloriesBurned = caloriesBurned;
        this.completed = true;
    }

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }

    public Long getExerciseTypeId() {
        return exerciseTypeId;
    }

    public void setExerciseTypeId(Long exerciseTypeId) {
        this.exerciseTypeId = exerciseTypeId;
    }

    public Integer getOrderInSession() {
        return orderInSession;
    }

    public void setOrderInSession(Integer orderInSession) {
        this.orderInSession = orderInSession;
    }

    public Integer getSets() {
        return sets;
    }

    public void setSets(Integer sets) {
        this.sets = sets;
    }

    public String getRepsPerSet() {
        return repsPerSet;
    }

    public void setRepsPerSet(String repsPerSet) {
        this.repsPerSet = repsPerSet;
    }

    public String getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(String weightKg) {
        this.weightKg = weightKg;
    }

    public Integer getRestSeconds() {
        return restSeconds;
    }

    public void setRestSeconds(Integer restSeconds) {
        this.restSeconds = restSeconds;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public Integer getCaloriesBurned() {
        return caloriesBurned;
    }

    public void setCaloriesBurned(Integer caloriesBurned) {
        this.caloriesBurned = caloriesBurned;
    }

    public Integer getAverageHeartRate() {
        return averageHeartRate;
    }

    public void setAverageHeartRate(Integer averageHeartRate) {
        this.averageHeartRate = averageHeartRate;
    }

    public Integer getMaxHeartRate() {
        return maxHeartRate;
    }

    public void setMaxHeartRate(Integer maxHeartRate) {
        this.maxHeartRate = maxHeartRate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Integer getPerceivedExertion() {
        return perceivedExertion;
    }

    public void setPerceivedExertion(Integer perceivedExertion) {
        this.perceivedExertion = perceivedExertion;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public void setCompleted(Boolean completed) {
        this.completed = completed;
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
        return "ExerciseLog{" +
                "id=" + id +
                ", sessionId=" + sessionId +
                ", exerciseTypeId=" + exerciseTypeId +
                ", orderInSession=" + orderInSession +
                ", sets=" + sets +
                ", repsPerSet='" + repsPerSet + '\'' +
                ", weightKg='" + weightKg + '\'' +
                ", restSeconds=" + restSeconds +
                ", durationMinutes=" + durationMinutes +
                ", distanceKm=" + distanceKm +
                ", caloriesBurned=" + caloriesBurned +
                ", averageHeartRate=" + averageHeartRate +
                ", maxHeartRate=" + maxHeartRate +
                ", notes='" + notes + '\'' +
                ", perceivedExertion=" + perceivedExertion +
                ", completed=" + completed +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}