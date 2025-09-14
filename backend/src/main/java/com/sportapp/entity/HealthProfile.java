package com.sportapp.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Health profile entity containing user's personal health information
 */
@TableName("health_profiles")
public class HealthProfile {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("birth_date")
    private LocalDate birthDate;

    @TableField("gender")
    private String gender; // male, female, other

    @TableField("height_cm")
    private BigDecimal heightCm;

    @TableField("activity_level")
    private String activityLevel; // sedentary, lightly_active, moderately_active, very_active, extra_active

    @TableField("emergency_contact_name")
    private String emergencyContactName;

    @TableField("emergency_contact_phone")
    private String emergencyContactPhone;

    @TableField("emergency_contact_relationship")
    private String emergencyContactRelationship;

    @TableField("medical_conditions")
    private String medicalConditions; // JSON array as string for SQLite

    @TableField("allergies")
    private String allergies; // JSON array as string for SQLite

    @TableField("medications")
    private String medications; // JSON array as string for SQLite

    @TableField("doctor_name")
    private String doctorName;

    @TableField("doctor_phone")
    private String doctorPhone;

    @TableField("doctor_email")
    private String doctorEmail;

    @TableField("blood_type")
    private String bloodType; // A+, A-, B+, B-, AB+, AB-, O+, O-

    @TableField("insurance_provider")
    private String insuranceProvider;

    @TableField("insurance_policy_number")
    private String insurancePolicyNumber;

    @TableField("fitness_goals")
    private String fitnessGoals; // JSON array as string for SQLite

    @TableField("health_notes")
    private String healthNotes;

    @TableField("preferred_units")
    private String preferredUnits; // metric, imperial

    @TableField("data_sharing_consent")
    private Boolean dataSharingConsent; // for sharing with healthcare providers

    @TableField("last_physical_exam")
    private LocalDate lastPhysicalExam;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;

    // Default constructor
    public HealthProfile() {}

    // Constructor for basic profile setup
    public HealthProfile(Long userId, LocalDate birthDate, String gender, BigDecimal heightCm) {
        this.userId = userId;
        this.birthDate = birthDate;
        this.gender = gender;
        this.heightCm = heightCm;
        this.activityLevel = "moderately_active";
        this.preferredUnits = "metric";
        this.dataSharingConsent = false;
    }

    // Constructor for comprehensive profile setup
    public HealthProfile(Long userId, LocalDate birthDate, String gender, BigDecimal heightCm,
                        String activityLevel, String emergencyContactName, String emergencyContactPhone,
                        String emergencyContactRelationship) {
        this(userId, birthDate, gender, heightCm);
        this.activityLevel = activityLevel;
        this.emergencyContactName = emergencyContactName;
        this.emergencyContactPhone = emergencyContactPhone;
        this.emergencyContactRelationship = emergencyContactRelationship;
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

    public LocalDate getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(LocalDate birthDate) {
        this.birthDate = birthDate;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public BigDecimal getHeightCm() {
        return heightCm;
    }

    public void setHeightCm(BigDecimal heightCm) {
        this.heightCm = heightCm;
    }

    public String getActivityLevel() {
        return activityLevel;
    }

    public void setActivityLevel(String activityLevel) {
        this.activityLevel = activityLevel;
    }

    public String getEmergencyContactName() {
        return emergencyContactName;
    }

    public void setEmergencyContactName(String emergencyContactName) {
        this.emergencyContactName = emergencyContactName;
    }

    public String getEmergencyContactPhone() {
        return emergencyContactPhone;
    }

    public void setEmergencyContactPhone(String emergencyContactPhone) {
        this.emergencyContactPhone = emergencyContactPhone;
    }

    public String getEmergencyContactRelationship() {
        return emergencyContactRelationship;
    }

    public void setEmergencyContactRelationship(String emergencyContactRelationship) {
        this.emergencyContactRelationship = emergencyContactRelationship;
    }

    public String getMedicalConditions() {
        return medicalConditions;
    }

    public void setMedicalConditions(String medicalConditions) {
        this.medicalConditions = medicalConditions;
    }

    public String getAllergies() {
        return allergies;
    }

    public void setAllergies(String allergies) {
        this.allergies = allergies;
    }

    public String getMedications() {
        return medications;
    }

    public void setMedications(String medications) {
        this.medications = medications;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public String getDoctorPhone() {
        return doctorPhone;
    }

    public void setDoctorPhone(String doctorPhone) {
        this.doctorPhone = doctorPhone;
    }

    public String getDoctorEmail() {
        return doctorEmail;
    }

    public void setDoctorEmail(String doctorEmail) {
        this.doctorEmail = doctorEmail;
    }

    public String getBloodType() {
        return bloodType;
    }

    public void setBloodType(String bloodType) {
        this.bloodType = bloodType;
    }

    public String getInsuranceProvider() {
        return insuranceProvider;
    }

    public void setInsuranceProvider(String insuranceProvider) {
        this.insuranceProvider = insuranceProvider;
    }

    public String getInsurancePolicyNumber() {
        return insurancePolicyNumber;
    }

    public void setInsurancePolicyNumber(String insurancePolicyNumber) {
        this.insurancePolicyNumber = insurancePolicyNumber;
    }

    public String getFitnessGoals() {
        return fitnessGoals;
    }

    public void setFitnessGoals(String fitnessGoals) {
        this.fitnessGoals = fitnessGoals;
    }

    public String getHealthNotes() {
        return healthNotes;
    }

    public void setHealthNotes(String healthNotes) {
        this.healthNotes = healthNotes;
    }

    public String getPreferredUnits() {
        return preferredUnits;
    }

    public void setPreferredUnits(String preferredUnits) {
        this.preferredUnits = preferredUnits;
    }

    public Boolean getDataSharingConsent() {
        return dataSharingConsent;
    }

    public void setDataSharingConsent(Boolean dataSharingConsent) {
        this.dataSharingConsent = dataSharingConsent;
    }

    public LocalDate getLastPhysicalExam() {
        return lastPhysicalExam;
    }

    public void setLastPhysicalExam(LocalDate lastPhysicalExam) {
        this.lastPhysicalExam = lastPhysicalExam;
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
        return "HealthProfile{" +
                "id=" + id +
                ", userId=" + userId +
                ", birthDate=" + birthDate +
                ", gender='" + gender + '\'' +
                ", heightCm=" + heightCm +
                ", activityLevel='" + activityLevel + '\'' +
                ", emergencyContactName='" + emergencyContactName + '\'' +
                ", emergencyContactPhone='" + emergencyContactPhone + '\'' +
                ", bloodType='" + bloodType + '\'' +
                ", preferredUnits='" + preferredUnits + '\'' +
                ", dataSharingConsent=" + dataSharingConsent +
                ", lastPhysicalExam=" + lastPhysicalExam +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                '}';
    }
}