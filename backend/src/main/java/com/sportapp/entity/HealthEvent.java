package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.LocalDateTime;

/**
 * Health event entity representing medical appointments, symptoms, and health-related events
 */
@TableName("health_events")
public class HealthEvent {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("event_type")
    private String eventType; // appointment, symptom, medication, test_result, emergency, custom

    @TableField("title")
    private String title;

    @TableField("description")
    private String description;

    @TableField("event_date")
    private LocalDateTime eventDate;

    @TableField("duration_minutes")
    private Integer durationMinutes; // For appointments

    @TableField("location")
    private String location; // Hospital, clinic name, or address

    @TableField("healthcare_provider")
    private String healthcareProvider; // Doctor name, clinic, etc.

    @TableField("provider_specialty")
    private String providerSpecialty; // general_practice, cardiology, etc.

    @TableField("severity")
    private String severity; // low, medium, high, critical (for symptoms/emergencies)

    @TableField("status")
    private String status; // scheduled, completed, cancelled, rescheduled

    @TableField("reminder_minutes")
    private Integer reminderMinutes; // Minutes before event for reminder

    @TableField("notes")
    private String notes;

    @TableField("symptoms")
    private String symptoms; // JSON array as string for SQLite

    @TableField("medications_discussed")
    private String medicationsDiscussed; // JSON array as string for SQLite

    @TableField("test_results")
    private String testResults; // JSON object as string for SQLite

    @TableField("follow_up_required")
    private Boolean followUpRequired;

    @TableField("follow_up_date")
    private LocalDateTime followUpDate;

    @TableField("follow_up_notes")
    private String followUpNotes;

    @TableField("cost")
    private String cost; // Optional cost tracking

    @TableField("insurance_claim")
    private String insuranceClaim; // Claim number or details

    @TableField("attachments")
    private String attachments; // JSON array of file paths/URLs

    @TableField("tags")
    private String tags; // JSON array of user-defined tags

    @TableField("is_emergency")
    private Boolean isEmergency;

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
    public HealthEvent() {}

    // Constructor for appointments
    public HealthEvent(Long userId, String title, String description, LocalDateTime eventDate,
                      Integer durationMinutes, String location, String healthcareProvider) {
        this.userId = userId;
        this.eventType = "appointment";
        this.title = title;
        this.description = description;
        this.eventDate = eventDate;
        this.durationMinutes = durationMinutes;
        this.location = location;
        this.healthcareProvider = healthcareProvider;
        this.status = "scheduled";
        this.isEmergency = false;
        this.followUpRequired = false;
        this.reminderMinutes = 60; // Default 1 hour reminder
    }

    // Constructor for symptoms
    public HealthEvent(Long userId, String title, String description, LocalDateTime eventDate,
                      String severity, String symptoms) {
        this.userId = userId;
        this.eventType = "symptom";
        this.title = title;
        this.description = description;
        this.eventDate = eventDate;
        this.severity = severity;
        this.symptoms = symptoms;
        this.status = "completed";
        this.isEmergency = "critical".equals(severity);
    }

    // Constructor for medication events
    public HealthEvent(Long userId, String title, String description, LocalDateTime eventDate,
                      String medicationsDiscussed, String notes) {
        this.userId = userId;
        this.eventType = "medication";
        this.title = title;
        this.description = description;
        this.eventDate = eventDate;
        this.medicationsDiscussed = medicationsDiscussed;
        this.notes = notes;
        this.status = "completed";
        this.isEmergency = false;
    }

    // Constructor for custom events
    public HealthEvent(Long userId, String eventType, String title, String description,
                      LocalDateTime eventDate, String notes) {
        this.userId = userId;
        this.eventType = eventType;
        this.title = title;
        this.description = description;
        this.eventDate = eventDate;
        this.notes = notes;
        this.status = "completed";
        this.isEmergency = false;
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

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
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

    public LocalDateTime getEventDate() {
        return eventDate;
    }

    public void setEventDate(LocalDateTime eventDate) {
        this.eventDate = eventDate;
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

    public String getHealthcareProvider() {
        return healthcareProvider;
    }

    public void setHealthcareProvider(String healthcareProvider) {
        this.healthcareProvider = healthcareProvider;
    }

    public String getProviderSpecialty() {
        return providerSpecialty;
    }

    public void setProviderSpecialty(String providerSpecialty) {
        this.providerSpecialty = providerSpecialty;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getReminderMinutes() {
        return reminderMinutes;
    }

    public void setReminderMinutes(Integer reminderMinutes) {
        this.reminderMinutes = reminderMinutes;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(String symptoms) {
        this.symptoms = symptoms;
    }

    public String getMedicationsDiscussed() {
        return medicationsDiscussed;
    }

    public void setMedicationsDiscussed(String medicationsDiscussed) {
        this.medicationsDiscussed = medicationsDiscussed;
    }

    public String getTestResults() {
        return testResults;
    }

    public void setTestResults(String testResults) {
        this.testResults = testResults;
    }

    public Boolean getFollowUpRequired() {
        return followUpRequired;
    }

    public void setFollowUpRequired(Boolean followUpRequired) {
        this.followUpRequired = followUpRequired;
    }

    public LocalDateTime getFollowUpDate() {
        return followUpDate;
    }

    public void setFollowUpDate(LocalDateTime followUpDate) {
        this.followUpDate = followUpDate;
    }

    public String getFollowUpNotes() {
        return followUpNotes;
    }

    public void setFollowUpNotes(String followUpNotes) {
        this.followUpNotes = followUpNotes;
    }

    public String getCost() {
        return cost;
    }

    public void setCost(String cost) {
        this.cost = cost;
    }

    public String getInsuranceClaim() {
        return insuranceClaim;
    }

    public void setInsuranceClaim(String insuranceClaim) {
        this.insuranceClaim = insuranceClaim;
    }

    public String getAttachments() {
        return attachments;
    }

    public void setAttachments(String attachments) {
        this.attachments = attachments;
    }

    public String getTags() {
        return tags;
    }

    public void setTags(String tags) {
        this.tags = tags;
    }

    public Boolean getIsEmergency() {
        return isEmergency;
    }

    public void setIsEmergency(Boolean isEmergency) {
        this.isEmergency = isEmergency;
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
        return "HealthEvent{" +
                "id=" + id +
                ", userId=" + userId +
                ", eventType='" + eventType + '\'' +
                ", title='" + title + '\'' +
                ", description='" + description + '\'' +
                ", eventDate=" + eventDate +
                ", durationMinutes=" + durationMinutes +
                ", location='" + location + '\'' +
                ", healthcareProvider='" + healthcareProvider + '\'' +
                ", severity='" + severity + '\'' +
                ", status='" + status + '\'' +
                ", followUpRequired=" + followUpRequired +
                ", followUpDate=" + followUpDate +
                ", isEmergency=" + isEmergency +
                ", completedAt=" + completedAt +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}