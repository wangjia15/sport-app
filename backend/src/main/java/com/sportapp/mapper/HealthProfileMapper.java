package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.HealthProfile;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDate;
import java.util.Map;

/**
 * Mapper interface for HealthProfile entity
 */
@Mapper
public interface HealthProfileMapper extends BaseMapper<HealthProfile> {

    /**
     * Find health profile by user ID
     */
    @Select("SELECT * FROM health_profiles WHERE user_id = #{userId} AND deleted = 0")
    HealthProfile findByUserId(@Param("userId") Long userId);

    /**
     * Check if health profile exists for user
     */
    @Select("SELECT COUNT(*) FROM health_profiles WHERE user_id = #{userId} AND deleted = 0")
    int existsByUserId(@Param("userId") Long userId);

    /**
     * Update emergency contact information
     */
    @Update("UPDATE health_profiles SET " +
            "emergency_contact_name = #{contactName}, " +
            "emergency_contact_phone = #{contactPhone}, " +
            "emergency_contact_relationship = #{contactRelationship}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateEmergencyContact(@Param("userId") Long userId,
                              @Param("contactName") String contactName,
                              @Param("contactPhone") String contactPhone,
                              @Param("contactRelationship") String contactRelationship);

    /**
     * Update doctor information
     */
    @Update("UPDATE health_profiles SET " +
            "doctor_name = #{doctorName}, " +
            "doctor_phone = #{doctorPhone}, " +
            "doctor_email = #{doctorEmail}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateDoctorInfo(@Param("userId") Long userId,
                        @Param("doctorName") String doctorName,
                        @Param("doctorPhone") String doctorPhone,
                        @Param("doctorEmail") String doctorEmail);

    /**
     * Update medical information
     */
    @Update("UPDATE health_profiles SET " +
            "medical_conditions = #{medicalConditions}, " +
            "allergies = #{allergies}, " +
            "medications = #{medications}, " +
            "blood_type = #{bloodType}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateMedicalInfo(@Param("userId") Long userId,
                         @Param("medicalConditions") String medicalConditions,
                         @Param("allergies") String allergies,
                         @Param("medications") String medications,
                         @Param("bloodType") String bloodType);

    /**
     * Update insurance information
     */
    @Update("UPDATE health_profiles SET " +
            "insurance_provider = #{insuranceProvider}, " +
            "insurance_policy_number = #{insurancePolicyNumber}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateInsuranceInfo(@Param("userId") Long userId,
                           @Param("insuranceProvider") String insuranceProvider,
                           @Param("insurancePolicyNumber") String insurancePolicyNumber);

    /**
     * Update fitness goals
     */
    @Update("UPDATE health_profiles SET " +
            "fitness_goals = #{fitnessGoals}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateFitnessGoals(@Param("userId") Long userId, @Param("fitnessGoals") String fitnessGoals);

    /**
     * Update activity level
     */
    @Update("UPDATE health_profiles SET " +
            "activity_level = #{activityLevel}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateActivityLevel(@Param("userId") Long userId, @Param("activityLevel") String activityLevel);

    /**
     * Update preferred units
     */
    @Update("UPDATE health_profiles SET " +
            "preferred_units = #{preferredUnits}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updatePreferredUnits(@Param("userId") Long userId, @Param("preferredUnits") String preferredUnits);

    /**
     * Update data sharing consent
     */
    @Update("UPDATE health_profiles SET " +
            "data_sharing_consent = #{consent}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateDataSharingConsent(@Param("userId") Long userId, @Param("consent") Boolean consent);

    /**
     * Update last physical exam date
     */
    @Update("UPDATE health_profiles SET " +
            "last_physical_exam = #{examDate}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateLastPhysicalExam(@Param("userId") Long userId, @Param("examDate") LocalDate examDate);

    /**
     * Update health notes
     */
    @Update("UPDATE health_profiles SET " +
            "health_notes = #{healthNotes}, " +
            "updated_at = CURRENT_TIMESTAMP " +
            "WHERE user_id = #{userId} AND deleted = 0")
    int updateHealthNotes(@Param("userId") Long userId, @Param("healthNotes") String healthNotes);

    /**
     * Get basic profile info for BMI calculation
     */
    @Select("SELECT height_cm, birth_date, gender, activity_level, preferred_units " +
            "FROM health_profiles WHERE user_id = #{userId} AND deleted = 0")
    Map<String, Object> getBasicProfileInfo(@Param("userId") Long userId);

    /**
     * Get emergency contact information
     */
    @Select("SELECT emergency_contact_name, emergency_contact_phone, emergency_contact_relationship " +
            "FROM health_profiles WHERE user_id = #{userId} AND deleted = 0")
    Map<String, Object> getEmergencyContactInfo(@Param("userId") Long userId);

    /**
     * Get doctor information
     */
    @Select("SELECT doctor_name, doctor_phone, doctor_email " +
            "FROM health_profiles WHERE user_id = #{userId} AND deleted = 0")
    Map<String, Object> getDoctorInfo(@Param("userId") Long userId);

    /**
     * Get medical information for export
     */
    @Select("SELECT medical_conditions, allergies, medications, blood_type " +
            "FROM health_profiles WHERE user_id = #{userId} AND deleted = 0")
    Map<String, Object> getMedicalInfo(@Param("userId") Long userId);

    /**
     * Get insurance information
     */
    @Select("SELECT insurance_provider, insurance_policy_number " +
            "FROM health_profiles WHERE user_id = #{userId} AND deleted = 0")
    Map<String, Object> getInsuranceInfo(@Param("userId") Long userId);

    /**
     * Get profiles that need physical exam reminders (last exam > 1 year ago)
     */
    @Select("SELECT user_id, last_physical_exam " +
            "FROM health_profiles " +
            "WHERE (last_physical_exam IS NULL OR last_physical_exam < DATE('now', '-1 year')) " +
            "AND deleted = 0")
    Map<String, Object> getProfilesNeedingPhysicalExam();

    /**
     * Count profiles by activity level
     */
    @Select("SELECT activity_level, COUNT(*) as count " +
            "FROM health_profiles " +
            "WHERE deleted = 0 " +
            "GROUP BY activity_level " +
            "ORDER BY count DESC")
    Map<String, Object> getActivityLevelDistribution();

    /**
     * Count profiles with emergency contacts
     */
    @Select("SELECT COUNT(*) FROM health_profiles " +
            "WHERE emergency_contact_name IS NOT NULL " +
            "AND emergency_contact_phone IS NOT NULL " +
            "AND deleted = 0")
    int countProfilesWithEmergencyContact();

    /**
     * Count profiles with complete medical info
     */
    @Select("SELECT COUNT(*) FROM health_profiles " +
            "WHERE medical_conditions IS NOT NULL " +
            "AND allergies IS NOT NULL " +
            "AND medications IS NOT NULL " +
            "AND blood_type IS NOT NULL " +
            "AND deleted = 0")
    int countProfilesWithCompleteMedicalInfo();

    /**
     * Get profile completeness score
     */
    @Select("SELECT " +
            "CASE " +
            "  WHEN birth_date IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN gender IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN height_cm IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN emergency_contact_name IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN doctor_name IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN medical_conditions IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN allergies IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN medications IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN blood_type IS NOT NULL THEN 1 ELSE 0 END + " +
            "  CASE WHEN insurance_provider IS NOT NULL THEN 1 ELSE 0 END " +
            "  as completeness_score " +
            "FROM health_profiles WHERE user_id = #{userId} AND deleted = 0")
    Integer getProfileCompletenessScore(@Param("userId") Long userId);
}