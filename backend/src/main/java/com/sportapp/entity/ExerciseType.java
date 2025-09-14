package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.LocalDateTime;

/**
 * Exercise type entity representing different types of exercises (strength, cardio, flexibility, sports)
 */
@TableName("exercise_types")
public class ExerciseType {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("name")
    private String name;

    @TableField("description")
    private String description;

    @TableField("category")
    private String category; // strength, cardio, flexibility, sports

    @TableField("muscle_groups")
    private String muscleGroups; // JSON array as string for SQLite

    @TableField("equipment_needed")
    private String equipmentNeeded;

    @TableField("difficulty_level")
    private String difficultyLevel; // beginner, intermediate, advanced

    @TableField("instructions")
    private String instructions;

    @TableField("is_custom")
    private Boolean isCustom; // false for predefined exercises, true for user-created

    @TableField("created_by")
    private Long createdBy; // user_id who created custom exercise

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public ExerciseType() {}

    // Constructor for predefined exercises
    public ExerciseType(String name, String description, String category, String muscleGroups,
                       String equipmentNeeded, String difficultyLevel, String instructions) {
        this.name = name;
        this.description = description;
        this.category = category;
        this.muscleGroups = muscleGroups;
        this.equipmentNeeded = equipmentNeeded;
        this.difficultyLevel = difficultyLevel;
        this.instructions = instructions;
        this.isCustom = false;
    }

    // Constructor for custom exercises
    public ExerciseType(String name, String description, String category, String muscleGroups,
                       String equipmentNeeded, String difficultyLevel, String instructions, Long createdBy) {
        this(name, description, category, muscleGroups, equipmentNeeded, difficultyLevel, instructions);
        this.createdBy = createdBy;
        this.isCustom = true;
    }

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getMuscleGroups() {
        return muscleGroups;
    }

    public void setMuscleGroups(String muscleGroups) {
        this.muscleGroups = muscleGroups;
    }

    public String getEquipmentNeeded() {
        return equipmentNeeded;
    }

    public void setEquipmentNeeded(String equipmentNeeded) {
        this.equipmentNeeded = equipmentNeeded;
    }

    public String getDifficultyLevel() {
        return difficultyLevel;
    }

    public void setDifficultyLevel(String difficultyLevel) {
        this.difficultyLevel = difficultyLevel;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public Boolean getIsCustom() {
        return isCustom;
    }

    public void setIsCustom(Boolean isCustom) {
        this.isCustom = isCustom;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Long createdBy) {
        this.createdBy = createdBy;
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
        return "ExerciseType{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", description='" + description + '\'' +
                ", category='" + category + '\'' +
                ", muscleGroups='" + muscleGroups + '\'' +
                ", equipmentNeeded='" + equipmentNeeded + '\'' +
                ", difficultyLevel='" + difficultyLevel + '\'' +
                ", isCustom=" + isCustom +
                ", createdBy=" + createdBy +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}