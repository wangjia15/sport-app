package com.sportapp.service;

import com.sportapp.entity.HealthEvent;
import com.sportapp.entity.HealthGoal;
import com.sportapp.entity.HealthMetric;
import com.sportapp.entity.HealthProfile;
import com.sportapp.mapper.HealthEventMapper;
import com.sportapp.mapper.HealthGoalMapper;
import com.sportapp.mapper.HealthMetricMapper;
import com.sportapp.mapper.HealthProfileMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for HealthService
 */
@ExtendWith(MockitoExtension.class)
class HealthServiceTest {

    @Mock
    private HealthMetricMapper healthMetricMapper;

    @Mock
    private HealthProfileMapper healthProfileMapper;

    @Mock
    private HealthGoalMapper healthGoalMapper;

    @Mock
    private HealthEventMapper healthEventMapper;

    @InjectMocks
    private HealthService healthService;

    private HealthMetric testWeightMetric;
    private HealthMetric testBloodPressureMetric;
    private HealthProfile testProfile;
    private HealthGoal testWeightLossGoal;
    private HealthEvent testAppointment;
    private final Long TEST_USER_ID = 1L;

    @BeforeEach
    void setUp() {
        // Setup test weight metric
        testWeightMetric = new HealthMetric();
        testWeightMetric.setId(1L);
        testWeightMetric.setUserId(TEST_USER_ID);
        testWeightMetric.setMetricType("weight");
        testWeightMetric.setValue(new BigDecimal("75.5"));
        testWeightMetric.setUnit("kg");
        testWeightMetric.setRecordedAt(LocalDateTime.now());
        testWeightMetric.setDeviceSource("manual");

        // Setup test blood pressure metric
        testBloodPressureMetric = new HealthMetric();
        testBloodPressureMetric.setId(2L);
        testBloodPressureMetric.setUserId(TEST_USER_ID);
        testBloodPressureMetric.setMetricType("blood_pressure");
        testBloodPressureMetric.setValue(new BigDecimal("120")); // systolic
        testBloodPressureMetric.setValueSecondary(new BigDecimal("80")); // diastolic
        testBloodPressureMetric.setUnit("mmHg");
        testBloodPressureMetric.setRecordedAt(LocalDateTime.now());
        testBloodPressureMetric.setDeviceSource("manual");

        // Setup test health profile
        testProfile = new HealthProfile();
        testProfile.setId(1L);
        testProfile.setUserId(TEST_USER_ID);
        testProfile.setBirthDate(LocalDate.of(1990, 5, 15));
        testProfile.setGender("male");
        testProfile.setHeightCm(new BigDecimal("175"));
        testProfile.setActivityLevel("moderately_active");
        testProfile.setPreferredUnits("metric");

        // Setup test weight loss goal
        testWeightLossGoal = new HealthGoal();
        testWeightLossGoal.setId(1L);
        testWeightLossGoal.setUserId(TEST_USER_ID);
        testWeightLossGoal.setGoalType("weight_loss");
        testWeightLossGoal.setTitle("Lose 10kg");
        testWeightLossGoal.setDescription("Lose 10kg in 6 months");
        testWeightLossGoal.setTargetValue(new BigDecimal("65"));
        testWeightLossGoal.setCurrentValue(new BigDecimal("75"));
        testWeightLossGoal.setUnit("kg");
        testWeightLossGoal.setStartDate(LocalDate.now());
        testWeightLossGoal.setTargetDate(LocalDate.now().plusMonths(6));
        testWeightLossGoal.setStatus("active");
        testWeightLossGoal.setCompletionPercentage(BigDecimal.ZERO);

        // Setup test appointment
        testAppointment = new HealthEvent();
        testAppointment.setId(1L);
        testAppointment.setUserId(TEST_USER_ID);
        testAppointment.setEventType("appointment");
        testAppointment.setTitle("Annual Checkup");
        testAppointment.setDescription("Annual physical examination");
        testAppointment.setEventDate(LocalDateTime.now().plusDays(7));
        testAppointment.setDurationMinutes(60);
        testAppointment.setLocation("City Medical Center");
        testAppointment.setHealthcareProvider("Dr. Smith");
        testAppointment.setStatus("scheduled");
        testAppointment.setIsEmergency(false);
    }

    // ======================
    // Health Metric Tests
    // ======================

    @Test
    void getUserHealthMetrics_ShouldReturnAllUserMetrics() {
        // Arrange
        List<HealthMetric> expectedMetrics = Arrays.asList(testWeightMetric, testBloodPressureMetric);
        when(healthMetricMapper.selectList(any())).thenReturn(expectedMetrics);

        // Act
        List<HealthMetric> result = healthService.getUserHealthMetrics(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        assertTrue(result.contains(testWeightMetric));
        assertTrue(result.contains(testBloodPressureMetric));
        verify(healthMetricMapper).selectList(any());
    }

    @Test
    void getHealthMetricsByType_ShouldReturnMetricsOfSpecificType() {
        // Arrange
        List<HealthMetric> expectedWeightMetrics = Arrays.asList(testWeightMetric);
        when(healthMetricMapper.findByUserIdAndMetricType(TEST_USER_ID, "weight")).thenReturn(expectedWeightMetrics);

        // Act
        List<HealthMetric> result = healthService.getHealthMetricsByType(TEST_USER_ID, "weight");

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("weight", result.get(0).getMetricType());
        verify(healthMetricMapper).findByUserIdAndMetricType(TEST_USER_ID, "weight");
    }

    @Test
    void createHealthMetric_ShouldInsertMetricAndUpdateGoals() {
        // Arrange
        List<HealthGoal> relatedGoals = Arrays.asList(testWeightLossGoal);
        when(healthGoalMapper.findByUserIdAndGoalType(TEST_USER_ID, "weight")).thenReturn(relatedGoals);
        when(healthGoalMapper.updateGoalProgress(anyLong(), anyLong(), any(), any(), any(), any())).thenReturn(1);

        // Act
        HealthMetric result = healthService.createHealthMetric(testWeightMetric);

        // Assert
        assertNotNull(result);
        verify(healthMetricMapper).insert(testWeightMetric);
        verify(healthGoalMapper).findByUserIdAndGoalType(TEST_USER_ID, "weight");
    }

    @Test
    void updateHealthMetric_WithValidUser_ShouldUpdateSuccessfully() {
        // Arrange
        when(healthMetricMapper.selectById(1L)).thenReturn(testWeightMetric);
        when(healthMetricMapper.updateById(testWeightMetric)).thenReturn(1);

        // Act
        boolean result = healthService.updateHealthMetric(testWeightMetric, TEST_USER_ID);

        // Assert
        assertTrue(result);
        verify(healthMetricMapper).selectById(1L);
        verify(healthMetricMapper).updateById(testWeightMetric);
    }

    @Test
    void updateHealthMetric_WithInvalidUser_ShouldReturnFalse() {
        // Arrange
        when(healthMetricMapper.selectById(1L)).thenReturn(testWeightMetric);

        // Act
        boolean result = healthService.updateHealthMetric(testWeightMetric, 999L);

        // Assert
        assertFalse(result);
        verify(healthMetricMapper).selectById(1L);
        verify(healthMetricMapper, never()).updateById(any());
    }

    @Test
    void deleteHealthMetric_WithValidUser_ShouldDeleteSuccessfully() {
        // Arrange
        when(healthMetricMapper.selectById(1L)).thenReturn(testWeightMetric);
        when(healthMetricMapper.deleteById(1L)).thenReturn(1);

        // Act
        boolean result = healthService.deleteHealthMetric(1L, TEST_USER_ID);

        // Assert
        assertTrue(result);
        verify(healthMetricMapper).selectById(1L);
        verify(healthMetricMapper).deleteById(1L);
    }

    @Test
    void getLatestMetricByType_ShouldReturnMostRecentMetric() {
        // Arrange
        when(healthMetricMapper.findLatestByUserIdAndMetricType(TEST_USER_ID, "weight")).thenReturn(testWeightMetric);

        // Act
        HealthMetric result = healthService.getLatestMetricByType(TEST_USER_ID, "weight");

        // Assert
        assertNotNull(result);
        assertEquals(testWeightMetric, result);
        verify(healthMetricMapper).findLatestByUserIdAndMetricType(TEST_USER_ID, "weight");
    }

    // ======================
    // Health Profile Tests
    // ======================

    @Test
    void getHealthProfile_ShouldReturnUserProfile() {
        // Arrange
        when(healthProfileMapper.findByUserId(TEST_USER_ID)).thenReturn(testProfile);

        // Act
        HealthProfile result = healthService.getHealthProfile(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(testProfile, result);
        verify(healthProfileMapper).findByUserId(TEST_USER_ID);
    }

    @Test
    void createOrUpdateHealthProfile_WithExistingProfile_ShouldUpdate() {
        // Arrange
        when(healthProfileMapper.findByUserId(TEST_USER_ID)).thenReturn(testProfile);
        when(healthProfileMapper.updateById(testProfile)).thenReturn(1);

        // Act
        HealthProfile result = healthService.createOrUpdateHealthProfile(testProfile);

        // Assert
        assertNotNull(result);
        assertEquals(testProfile.getId(), result.getId());
        verify(healthProfileMapper).findByUserId(TEST_USER_ID);
        verify(healthProfileMapper).updateById(testProfile);
    }

    @Test
    void createOrUpdateHealthProfile_WithNewProfile_ShouldCreate() {
        // Arrange
        when(healthProfileMapper.findByUserId(TEST_USER_ID)).thenReturn(null);
        when(healthProfileMapper.insert(testProfile)).thenReturn(1);

        // Act
        HealthProfile result = healthService.createOrUpdateHealthProfile(testProfile);

        // Assert
        assertNotNull(result);
        verify(healthProfileMapper).findByUserId(TEST_USER_ID);
        verify(healthProfileMapper).insert(testProfile);
    }

    @Test
    void updateEmergencyContact_ShouldUpdateSuccessfully() {
        // Arrange
        when(healthProfileMapper.updateEmergencyContact(TEST_USER_ID, "John Doe", "555-1234", "spouse")).thenReturn(1);

        // Act
        boolean result = healthService.updateEmergencyContact(TEST_USER_ID, "John Doe", "555-1234", "spouse");

        // Assert
        assertTrue(result);
        verify(healthProfileMapper).updateEmergencyContact(TEST_USER_ID, "John Doe", "555-1234", "spouse");
    }

    @Test
    void getProfileCompletenessScore_ShouldReturnScore() {
        // Arrange
        when(healthProfileMapper.getProfileCompletenessScore(TEST_USER_ID)).thenReturn(8);

        // Act
        Integer result = healthService.getProfileCompletenessScore(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(8, result);
        verify(healthProfileMapper).getProfileCompletenessScore(TEST_USER_ID);
    }

    // ======================
    // Health Goal Tests
    // ======================

    @Test
    void getUserHealthGoals_ShouldReturnAllUserGoals() {
        // Arrange
        List<HealthGoal> expectedGoals = Arrays.asList(testWeightLossGoal);
        when(healthGoalMapper.findByUserId(TEST_USER_ID)).thenReturn(expectedGoals);

        // Act
        List<HealthGoal> result = healthService.getUserHealthGoals(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(testWeightLossGoal, result.get(0));
        verify(healthGoalMapper).findByUserId(TEST_USER_ID);
    }

    @Test
    void createHealthGoal_ShouldSetInitialProgressAndInsert() {
        // Arrange
        when(healthMetricMapper.findLatestByUserIdAndMetricType(TEST_USER_ID, "weight_loss")).thenReturn(testWeightMetric);
        when(healthGoalMapper.insert(testWeightLossGoal)).thenReturn(1);

        // Act
        HealthGoal result = healthService.createHealthGoal(testWeightLossGoal);

        // Assert
        assertNotNull(result);
        verify(healthGoalMapper).insert(testWeightLossGoal);
    }

    @Test
    void updateGoalProgress_WithValidGoal_ShouldUpdateProgressAndStatus() {
        // Arrange
        when(healthGoalMapper.selectById(1L)).thenReturn(testWeightLossGoal);
        when(healthGoalMapper.updateGoalProgress(anyLong(), anyLong(), any(), any(), any(), any())).thenReturn(1);
        BigDecimal newCurrentValue = new BigDecimal("70");

        // Act
        boolean result = healthService.updateGoalProgress(1L, TEST_USER_ID, newCurrentValue, null);

        // Assert
        assertTrue(result);
        verify(healthGoalMapper).selectById(1L);
        verify(healthGoalMapper).updateGoalProgress(anyLong(), anyLong(), any(), any(), any(), any());
    }

    @Test
    void updateGoalProgress_WithCompletedGoal_ShouldMarkAsCompleted() {
        // Arrange
        testWeightLossGoal.setCurrentValue(new BigDecimal("65")); // Target reached
        when(healthGoalMapper.selectById(1L)).thenReturn(testWeightLossGoal);
        when(healthGoalMapper.updateGoalProgress(anyLong(), anyLong(), any(), any(), any(), any())).thenReturn(1);
        when(healthGoalMapper.updateGoalStatus(anyLong(), anyLong(), eq("completed"), any())).thenReturn(1);

        // Act
        boolean result = healthService.updateGoalProgress(1L, TEST_USER_ID, new BigDecimal("65"), null);

        // Assert
        assertTrue(result);
        verify(healthGoalMapper).updateGoalStatus(anyLong(), anyLong(), eq("completed"), any());
    }

    @Test
    void getGoalsDueSoon_ShouldReturnGoalsDueWithinSpecifiedDays() {
        // Arrange
        List<HealthGoal> expectedGoals = Arrays.asList(testWeightLossGoal);
        when(healthGoalMapper.findDueSoon(TEST_USER_ID, 7)).thenReturn(expectedGoals);

        // Act
        List<HealthGoal> result = healthService.getGoalsDueSoon(TEST_USER_ID, 7);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(healthGoalMapper).findDueSoon(TEST_USER_ID, 7);
    }

    // ======================
    // Health Event Tests
    // ======================

    @Test
    void getUserHealthEvents_ShouldReturnAllUserEvents() {
        // Arrange
        List<HealthEvent> expectedEvents = Arrays.asList(testAppointment);
        when(healthEventMapper.findByUserId(TEST_USER_ID)).thenReturn(expectedEvents);

        // Act
        List<HealthEvent> result = healthService.getUserHealthEvents(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(testAppointment, result.get(0));
        verify(healthEventMapper).findByUserId(TEST_USER_ID);
    }

    @Test
    void createHealthEvent_ShouldInsertEvent() {
        // Arrange
        when(healthEventMapper.insert(testAppointment)).thenReturn(1);

        // Act
        HealthEvent result = healthService.createHealthEvent(testAppointment);

        // Assert
        assertNotNull(result);
        assertEquals(testAppointment, result);
        verify(healthEventMapper).insert(testAppointment);
    }

    @Test
    void completeHealthEvent_WithValidEvent_ShouldUpdateStatusAndCompletionTime() {
        // Arrange
        when(healthEventMapper.selectById(1L)).thenReturn(testAppointment);
        when(healthEventMapper.updateById(testAppointment)).thenReturn(1);

        // Act
        boolean result = healthService.completeHealthEvent(1L, TEST_USER_ID, "Completed successfully");

        // Assert
        assertTrue(result);
        assertEquals("completed", testAppointment.getStatus());
        assertNotNull(testAppointment.getCompletedAt());
        assertEquals("Completed successfully", testAppointment.getNotes());
        verify(healthEventMapper).selectById(1L);
        verify(healthEventMapper).updateById(testAppointment);
    }

    // ======================
    // Health Calculation Tests
    // ======================

    @Test
    void calculateBMI_WithValidData_ShouldReturnCorrectBMI() {
        // Arrange
        Map<String, Object> bmiData = new HashMap<>();
        bmiData.put("weight", new BigDecimal("75.5"));
        bmiData.put("height", new BigDecimal("175"));
        when(healthMetricMapper.getBMICalculationData(TEST_USER_ID)).thenReturn(bmiData);

        // Act
        BigDecimal result = healthService.calculateBMI(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(new BigDecimal("24.65"), result);
        verify(healthMetricMapper).getBMICalculationData(TEST_USER_ID);
    }

    @Test
    void calculateBMI_WithMissingData_ShouldReturnNull() {
        // Arrange
        when(healthMetricMapper.getBMICalculationData(TEST_USER_ID)).thenReturn(null);

        // Act
        BigDecimal result = healthService.calculateBMI(TEST_USER_ID);

        // Assert
        assertNull(result);
        verify(healthMetricMapper).getBMICalculationData(TEST_USER_ID);
    }

    @Test
    void getBMICategory_WithNormalWeight_ShouldReturnCorrectCategory() {
        // Arrange
        BigDecimal normalBMI = new BigDecimal("22.0");

        // Act
        String result = healthService.getBMICategory(normalBMI);

        // Assert
        assertEquals("Normal weight", result);
    }

    @Test
    void getBMICategory_WithUnderweight_ShouldReturnCorrectCategory() {
        // Arrange
        BigDecimal underweightBMI = new BigDecimal("17.0");

        // Act
        String result = healthService.getBMICategory(underweightBMI);

        // Assert
        assertEquals("Underweight", result);
    }

    @Test
    void getBMICategory_WithOverweight_ShouldReturnCorrectCategory() {
        // Arrange
        BigDecimal overweightBMI = new BigDecimal("27.0");

        // Act
        String result = healthService.getBMICategory(overweightBMI);

        // Assert
        assertEquals("Overweight", result);
    }

    @Test
    void getBMICategory_WithObese_ShouldReturnCorrectCategory() {
        // Arrange
        BigDecimal obeseBMI = new BigDecimal("32.0");

        // Act
        String result = healthService.getBMICategory(obeseBMI);

        // Assert
        assertEquals("Obese", result);
    }

    @Test
    void getBMICategory_WithNullBMI_ShouldReturnUnknown() {
        // Act
        String result = healthService.getBMICategory(null);

        // Assert
        assertEquals("Unknown", result);
    }

    @Test
    void getHealthStatistics_ShouldReturnComprehensiveStats() {
        // Arrange
        when(healthMetricMapper.countByUserId(TEST_USER_ID)).thenReturn(25);
        when(healthGoalMapper.countActiveGoals(TEST_USER_ID)).thenReturn(3);
        when(healthEventMapper.countByUserIdAndStatus(TEST_USER_ID, "scheduled")).thenReturn(2);

        Map<String, Object> bmiData = new HashMap<>();
        bmiData.put("weight", new BigDecimal("75.5"));
        bmiData.put("height", new BigDecimal("175"));
        when(healthMetricMapper.getBMICalculationData(TEST_USER_ID)).thenReturn(bmiData);

        List<Map<String, Object>> latestMetrics = Arrays.asList(
                Map.of("metric_type", "weight", "value", new BigDecimal("75.5"))
        );
        when(healthMetricMapper.getLatestMetricsSummary(TEST_USER_ID)).thenReturn(latestMetrics);

        Map<String, Object> goalStats = Map.of("total_goals", 5, "active_goals", 3);
        when(healthGoalMapper.getGoalStatsByUserId(TEST_USER_ID)).thenReturn(goalStats);

        // Act
        Map<String, Object> result = healthService.getHealthStatistics(TEST_USER_ID);

        // Assert
        assertNotNull(result);
        assertEquals(25, result.get("totalMetrics"));
        assertEquals(3, result.get("activeGoals"));
        assertEquals(2, result.get("upcomingEvents"));
        assertNotNull(result.get("bmi"));
        assertNotNull(result.get("bmiCategory"));
        assertNotNull(result.get("latestMetrics"));
        assertNotNull(result.get("goalStatistics"));
    }

    // ======================
    // Validation Tests
    // ======================

    @Test
    void doesUserOwnMetric_WithValidOwnership_ShouldReturnTrue() {
        // Arrange
        when(healthMetricMapper.selectById(1L)).thenReturn(testWeightMetric);

        // Act
        boolean result = healthService.doesUserOwnMetric(TEST_USER_ID, 1L);

        // Assert
        assertTrue(result);
        verify(healthMetricMapper).selectById(1L);
    }

    @Test
    void doesUserOwnMetric_WithInvalidOwnership_ShouldReturnFalse() {
        // Arrange
        when(healthMetricMapper.selectById(1L)).thenReturn(testWeightMetric);

        // Act
        boolean result = healthService.doesUserOwnMetric(999L, 1L);

        // Assert
        assertFalse(result);
        verify(healthMetricMapper).selectById(1L);
    }

    @Test
    void doesUserOwnGoal_WithValidOwnership_ShouldReturnTrue() {
        // Arrange
        when(healthGoalMapper.selectById(1L)).thenReturn(testWeightLossGoal);

        // Act
        boolean result = healthService.doesUserOwnGoal(TEST_USER_ID, 1L);

        // Assert
        assertTrue(result);
        verify(healthGoalMapper).selectById(1L);
    }

    @Test
    void doesUserOwnEvent_WithValidOwnership_ShouldReturnTrue() {
        // Arrange
        when(healthEventMapper.selectById(1L)).thenReturn(testAppointment);

        // Act
        boolean result = healthService.doesUserOwnEvent(TEST_USER_ID, 1L);

        // Assert
        assertTrue(result);
        verify(healthEventMapper).selectById(1L);
    }
}