package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.LocalDateTime;

/**
 * Exercise template entity for storing workout templates that can be reused
 */
@TableName("exercise_templates")
public class ExerciseTemplate {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("name")
    private String name;

    @TableField("description")
    private String description;

    @TableField("category")
    private String category; // strength, cardio, mixed, etc.

    @TableField("duration_minutes")
    private Integer durationMinutes; // estimated duration

    @TableField("difficulty_level")
    private String difficultyLevel; // beginner, intermediate, advanced

    @TableField("is_public")
    private Boolean isPublic; // whether template can be shared

    @TableField("exercise_data")
    private String exerciseData; // JSON string containing exercise template data

    @TableField("tags")
    private String tags; // JSON array as string for template categorization

    @TableField("used_count")
    private Integer usedCount; // track how often template is used

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public ExerciseTemplate() {}

    // Constructor for creating new templates
    public ExerciseTemplate(Long userId, String name, String description, String category,
                           Integer durationMinutes, String difficultyLevel, Boolean isPublic,
                           String exerciseData, String tags) {
        this.userId = userId;
        this.name = name;
        this.description = description;
        this.category = category;
        this.durationMinutes = durationMinutes;
        this.difficultyLevel = difficultyLevel;
        this.isPublic = isPublic;
        this.exerciseData = exerciseData;
        this.tags = tags;
        this.usedCount = 0;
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getDifficultyLevel() {
        return difficultyLevel;
    }

    public void setDifficultyLevel(String difficultyLevel) {
        this.difficultyLevel = difficultyLevel;
    }

    public Boolean getIsPublic() {
        return isPublic;
    }

    public void setIsPublic(Boolean isPublic) {
        this.isPublic = isPublic;
    }

    public String getExerciseData() {
        return exerciseData;
    }

    public void setExerciseData(String exerciseData) {
        this.exerciseData = exerciseData;
    }

    public String getTags() {
        return tags;
    }

    public void setTags(String tags) {
        this.tags = tags;
    }

    public Integer getUsedCount() {
        return usedCount;
    }

    public void setUsedCount(Integer usedCount) {
        this.usedCount = usedCount;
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
        return "ExerciseTemplate{" +
                "id=" + id +
                ", userId=" + userId +
                ", name='" + name + '\'' +
                ", description='" + description + '\'' +
                ", category='" + category + '\'' +
                ", durationMinutes=" + durationMinutes +
                ", difficultyLevel='" + difficultyLevel + '\'' +
                ", isPublic=" + isPublic +
                ", usedCount=" + usedCount +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}