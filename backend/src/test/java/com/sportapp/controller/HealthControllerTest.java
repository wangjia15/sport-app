package com.sportapp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sportapp.entity.HealthEvent;
import com.sportapp.entity.HealthGoal;
import com.sportapp.entity.HealthMetric;
import com.sportapp.entity.HealthProfile;
import com.sportapp.service.HealthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Comprehensive integration tests for HealthController
 */
@WebMvcTest(HealthController.class)
class HealthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private HealthService healthService;

    @Autowired
    private ObjectMapper objectMapper;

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
        testBloodPressureMetric.setValue(new BigDecimal("120"));
        testBloodPressureMetric.setValueSecondary(new BigDecimal("80"));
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
        testWeightLossGoal.setCompletionPercentage(new BigDecimal("20"));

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
    // Health Metrics Endpoints Tests
    // ======================

    @Test
    void getHealthMetrics_WithoutFilters_ShouldReturnAllMetrics() throws Exception {
        // Arrange
        List<HealthMetric> metrics = Arrays.asList(testWeightMetric, testBloodPressureMetric);
        when(healthService.getUserHealthMetrics(TEST_USER_ID)).thenReturn(metrics);

        // Act & Assert
        mockMvc.perform(get("/api/health/metrics"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].metricType", is("weight")))
                .andExpect(jsonPath("$[0].value", is(75.5)))
                .andExpect(jsonPath("$[1].id", is(2)))
                .andExpect(jsonPath("$[1].metricType", is("blood_pressure")))
                .andExpected(jsonPath("$[1].value", is(120)));

        verify(healthService).getUserHealthMetrics(TEST_USER_ID);
    }

    @Test
    void getHealthMetrics_WithMetricTypeFilter_ShouldReturnFilteredMetrics() throws Exception {
        // Arrange
        List<HealthMetric> weightMetrics = Arrays.asList(testWeightMetric);
        when(healthService.getHealthMetricsByType(TEST_USER_ID, "weight")).thenReturn(weightMetrics);

        // Act & Assert
        mockMvc.perform(get("/api/health/metrics")
                        .param("metricType", "weight"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].metricType", is("weight")));

        verify(healthService).getHealthMetricsByType(TEST_USER_ID, "weight");
    }

    @Test
    void getHealthMetrics_WithLimitFilter_ShouldReturnLimitedMetrics() throws Exception {
        // Arrange
        List<HealthMetric> recentMetrics = Arrays.asList(testWeightMetric);
        when(healthService.getRecentHealthMetrics(TEST_USER_ID, 5)).thenReturn(recentMetrics);

        // Act & Assert
        mockMvc.perform(get("/api/health/metrics")
                        .param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1)));

        verify(healthService).getRecentHealthMetrics(TEST_USER_ID, 5);
    }

    @Test
    void getHealthMetric_WithValidId_ShouldReturnMetric() throws Exception {
        // Arrange
        when(healthService.doesUserOwnMetric(TEST_USER_ID, 1L)).thenReturn(true);
        when(healthService.getById(1L)).thenReturn(testWeightMetric);

        // Act & Assert
        mockMvc.perform(get("/api/health/metrics/1"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.metricType", is("weight")))
                .andExpect(jsonPath("$.value", is(75.5)));

        verify(healthService).doesUserOwnMetric(TEST_USER_ID, 1L);
        verify(healthService).getById(1L);
    }

    @Test
    void getHealthMetric_WithUnauthorizedAccess_ShouldReturnNotFound() throws Exception {
        // Arrange
        when(healthService.doesUserOwnMetric(TEST_USER_ID, 1L)).thenReturn(false);

        // Act & Assert
        mockMvc.perform(get("/api/health/metrics/1"))
                .andExpect(status().isNotFound());

        verify(healthService).doesUserOwnMetric(TEST_USER_ID, 1L);
        verify(healthService, never()).getById(anyLong());
    }

    @Test
    void createHealthMetric_WithValidData_ShouldCreateAndReturnMetric() throws Exception {
        // Arrange
        when(healthService.createHealthMetric(any(HealthMetric.class))).thenReturn(testWeightMetric);

        // Act & Assert
        mockMvc.perform(post("/api/health/metrics")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testWeightMetric)))
                .andExpect(status().isCreated())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.metricType", is("weight")))
                .andExpect(jsonPath("$.value", is(75.5)));

        verify(healthService).createHealthMetric(any(HealthMetric.class));
    }

    @Test
    void updateHealthMetric_WithValidData_ShouldUpdateAndReturnMetric() throws Exception {
        // Arrange
        when(healthService.updateHealthMetric(any(HealthMetric.class), eq(TEST_USER_ID))).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/api/health/metrics/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testWeightMetric)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)));

        verify(healthService).updateHealthMetric(any(HealthMetric.class), eq(TEST_USER_ID));
    }

    @Test
    void updateHealthMetric_WithUnauthorizedAccess_ShouldReturnNotFound() throws Exception {
        // Arrange
        when(healthService.updateHealthMetric(any(HealthMetric.class), eq(TEST_USER_ID))).thenReturn(false);

        // Act & Assert
        mockMvc.perform(put("/api/health/metrics/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testWeightMetric)))
                .andExpect(status().isNotFound());

        verify(healthService).updateHealthMetric(any(HealthMetric.class), eq(TEST_USER_ID));
    }

    @Test
    void deleteHealthMetric_WithValidId_ShouldDeleteSuccessfully() throws Exception {
        // Arrange
        when(healthService.deleteHealthMetric(1L, TEST_USER_ID)).thenReturn(true);

        // Act & Assert
        mockMvc.perform(delete("/api/health/metrics/1"))
                .andExpect(status().isNoContent());

        verify(healthService).deleteHealthMetric(1L, TEST_USER_ID);
    }

    @Test
    void deleteHealthMetric_WithInvalidId_ShouldReturnNotFound() throws Exception {
        // Arrange
        when(healthService.deleteHealthMetric(999L, TEST_USER_ID)).thenReturn(false);

        // Act & Assert
        mockMvc.perform(delete("/api/health/metrics/999"))
                .andExpect(status().isNotFound());

        verify(healthService).deleteHealthMetric(999L, TEST_USER_ID);
    }

    @Test
    void getLatestMetric_WithValidType_ShouldReturnLatestMetric() throws Exception {
        // Arrange
        when(healthService.getLatestMetricByType(TEST_USER_ID, "weight")).thenReturn(testWeightMetric);

        // Act & Assert
        mockMvc.perform(get("/api/health/metrics/latest/weight"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.metricType", is("weight")))
                .andExpect(jsonPath("$.value", is(75.5)));

        verify(healthService).getLatestMetricByType(TEST_USER_ID, "weight");
    }

    @Test
    void searchHealthMetrics_WithQuery_ShouldReturnMatchingMetrics() throws Exception {
        // Arrange
        List<HealthMetric> searchResults = Arrays.asList(testWeightMetric);
        when(healthService.searchHealthMetrics(TEST_USER_ID, "weight")).thenReturn(searchResults);

        // Act & Assert
        mockMvc.perform(get("/api/health/metrics/search")
                        .param("q", "weight"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].metricType", is("weight")));

        verify(healthService).searchHealthMetrics(TEST_USER_ID, "weight");
    }

    // ======================
    // Health Profile Endpoints Tests
    // ======================

    @Test
    void getHealthProfile_ShouldReturnUserProfile() throws Exception {
        // Arrange
        when(healthService.getHealthProfile(TEST_USER_ID)).thenReturn(testProfile);

        // Act & Assert
        mockMvc.perform(get("/api/health/profile"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.gender", is("male")))
                .andExpected(jsonPath("$.heightCm", is(175)));

        verify(healthService).getHealthProfile(TEST_USER_ID);
    }

    @Test
    void getHealthProfile_WhenNotFound_ShouldReturnNotFound() throws Exception {
        // Arrange
        when(healthService.getHealthProfile(TEST_USER_ID)).thenReturn(null);

        // Act & Assert
        mockMvc.perform(get("/api/health/profile"))
                .andExpect(status().isNotFound());

        verify(healthService).getHealthProfile(TEST_USER_ID);
    }

    @Test
    void createOrUpdateHealthProfile_ShouldSaveAndReturnProfile() throws Exception {
        // Arrange
        when(healthService.createOrUpdateHealthProfile(any(HealthProfile.class))).thenReturn(testProfile);

        // Act & Assert
        mockMvc.perform(post("/api/health/profile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testProfile)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpected(jsonPath("$.gender", is("male")))
                .andExpect(jsonPath("$.heightCm", is(175)));

        verify(healthService).createOrUpdateHealthProfile(any(HealthProfile.class));
    }

    @Test
    void updateEmergencyContact_WithValidData_ShouldUpdateSuccessfully() throws Exception {
        // Arrange
        Map<String, String> contact = Map.of(
                "name", "John Doe",
                "phone", "555-1234",
                "relationship", "spouse"
        );
        when(healthService.updateEmergencyContact(TEST_USER_ID, "John Doe", "555-1234", "spouse")).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/api/health/profile/emergency-contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(contact)))
                .andExpect(status().isOk());

        verify(healthService).updateEmergencyContact(TEST_USER_ID, "John Doe", "555-1234", "spouse");
    }

    @Test
    void getProfileCompleteness_ShouldReturnCompletenessScore() throws Exception {
        // Arrange
        when(healthService.getProfileCompletenessScore(TEST_USER_ID)).thenReturn(8);

        // Act & Assert
        mockMvc.perform(get("/api/health/profile/completeness"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpected(jsonPath("$.completenessScore", is(8)));

        verify(healthService).getProfileCompletenessScore(TEST_USER_ID);
    }

    // ======================
    // Health Goals Endpoints Tests
    // ======================

    @Test
    void getHealthGoals_WithoutFilters_ShouldReturnAllGoals() throws Exception {
        // Arrange
        List<HealthGoal> goals = Arrays.asList(testWeightLossGoal);
        when(healthService.getUserHealthGoals(TEST_USER_ID)).thenReturn(goals);

        // Act & Assert
        mockMvc.perform(get("/api/health/goals"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpected(jsonPath("$[0].title", is("Lose 10kg")))
                .andExpected(jsonPath("$[0].goalType", is("weight_loss")));

        verify(healthService).getUserHealthGoals(TEST_USER_ID);
    }

    @Test
    void getActiveHealthGoals_ShouldReturnActiveGoals() throws Exception {
        // Arrange
        List<HealthGoal> activeGoals = Arrays.asList(testWeightLossGoal);
        when(healthService.getActiveHealthGoals(TEST_USER_ID)).thenReturn(activeGoals);

        // Act & Assert
        mockMvc.perform(get("/api/health/goals/active"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpected(jsonPath("$[0].status", is("active")));

        verify(healthService).getActiveHealthGoals(TEST_USER_ID);
    }

    @Test
    void createHealthGoal_WithValidData_ShouldCreateAndReturnGoal() throws Exception {
        // Arrange
        when(healthService.createHealthGoal(any(HealthGoal.class))).thenReturn(testWeightLossGoal);

        // Act & Assert
        mockMvc.perform(post("/api/health/goals")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testWeightLossGoal)))
                .andExpect(status().isCreated())
                .andExpected(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.title", is("Lose 10kg")));

        verify(healthService).createHealthGoal(any(HealthGoal.class));
    }

    @Test
    void updateGoalProgress_WithValidData_ShouldUpdateSuccessfully() throws Exception {
        // Arrange
        Map<String, BigDecimal> progress = Map.of(
                "currentValue", new BigDecimal("70"),
                "currentValueSecondary", new BigDecimal("0")
        );
        when(healthService.updateGoalProgress(1L, TEST_USER_ID, new BigDecimal("70"), new BigDecimal("0"))).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/api/health/goals/1/progress")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(progress)))
                .andExpect(status().isOk());

        verify(healthService).updateGoalProgress(eq(1L), eq(TEST_USER_ID), any(BigDecimal.class), any(BigDecimal.class));
    }

    @Test
    void getGoalsDueSoon_ShouldReturnGoalsDueWithinDays() throws Exception {
        // Arrange
        List<HealthGoal> dueSoonGoals = Arrays.asList(testWeightLossGoal);
        when(healthService.getGoalsDueSoon(TEST_USER_ID, 7)).thenReturn(dueSoonGoals);

        // Act & Assert
        mockMvc.perform(get("/api/health/goals/due-soon")
                        .param("days", "7"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1)));

        verify(healthService).getGoalsDueSoon(TEST_USER_ID, 7);
    }

    // ======================
    // Health Events Endpoints Tests
    // ======================

    @Test
    void getHealthEvents_WithoutFilters_ShouldReturnAllEvents() throws Exception {
        // Arrange
        List<HealthEvent> events = Arrays.asList(testAppointment);
        when(healthService.getUserHealthEvents(TEST_USER_ID)).thenReturn(events);

        // Act & Assert
        mockMvc.perform(get("/api/health/events"))
                .andExpect(status().isOk())
                .andExpected(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpected(jsonPath("$[0].title", is("Annual Checkup")))
                .andExpected(jsonPath("$[0].eventType", is("appointment")));

        verify(healthService).getUserHealthEvents(TEST_USER_ID);
    }

    @Test
    void getHealthEvents_WithUpcomingStatus_ShouldReturnUpcomingEvents() throws Exception {
        // Arrange
        List<HealthEvent> upcomingEvents = Arrays.asList(testAppointment);
        when(healthService.getUpcomingHealthEvents(TEST_USER_ID)).thenReturn(upcomingEvents);

        // Act & Assert
        mockMvc.perform(get("/api/health/events")
                        .param("status", "upcoming"))
                .andExpected(status().isOk())
                .andExpected(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1)));

        verify(healthService).getUpcomingHealthEvents(TEST_USER_ID);
    }

    @Test
    void createHealthEvent_WithValidData_ShouldCreateAndReturnEvent() throws Exception {
        // Arrange
        when(healthService.createHealthEvent(any(HealthEvent.class))).thenReturn(testAppointment);

        // Act & Assert
        mockMvc.perform(post("/api/health/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testAppointment)))
                .andExpected(status().isCreated())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.title", is("Annual Checkup")));

        verify(healthService).createHealthEvent(any(HealthEvent.class));
    }

    @Test
    void completeHealthEvent_WithValidId_ShouldCompleteSuccessfully() throws Exception {
        // Arrange
        Map<String, String> completion = Map.of("notes", "Completed successfully");
        when(healthService.completeHealthEvent(1L, TEST_USER_ID, "Completed successfully")).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/api/health/events/1/complete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(completion)))
                .andExpected(status().isOk());

        verify(healthService).completeHealthEvent(1L, TEST_USER_ID, "Completed successfully");
    }

    // ======================
    // Health Analytics Endpoints Tests
    // ======================

    @Test
    void getBMI_WithValidData_ShouldReturnBMIAndCategory() throws Exception {
        // Arrange
        BigDecimal bmi = new BigDecimal("24.65");
        when(healthService.calculateBMI(TEST_USER_ID)).thenReturn(bmi);
        when(healthService.getBMICategory(bmi)).thenReturn("Normal weight");

        // Act & Assert
        mockMvc.perform(get("/api/health/analytics/bmi"))
                .andExpected(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpected(jsonPath("$.bmi", is(24.65)))
                .andExpected(jsonPath("$.category", is("Normal weight")));

        verify(healthService).calculateBMI(TEST_USER_ID);
        verify(healthService).getBMICategory(bmi);
    }

    @Test
    void getBMI_WithInsufficientData_ShouldReturnMessage() throws Exception {
        // Arrange
        when(healthService.calculateBMI(TEST_USER_ID)).thenReturn(null);

        // Act & Assert
        mockMvc.perform(get("/api/health/analytics/bmi"))
                .andExpected(status().isOk())
                .andExpected(content().contentType(MediaType.APPLICATION_JSON))
                .andExpected(jsonPath("$.message", is("Insufficient data for BMI calculation")));

        verify(healthService).calculateBMI(TEST_USER_ID);
    }

    @Test
    void getHealthStatistics_ShouldReturnComprehensiveStats() throws Exception {
        // Arrange
        Map<String, Object> stats = Map.of(
                "totalMetrics", 25,
                "activeGoals", 3,
                "upcomingEvents", 2,
                "bmi", new BigDecimal("24.65"),
                "bmiCategory", "Normal weight"
        );
        when(healthService.getHealthStatistics(TEST_USER_ID)).thenReturn(stats);

        // Act & Assert
        mockMvc.perform(get("/api/health/analytics/statistics"))
                .andExpected(status().isOk())
                .andExpected(content().contentType(MediaType.APPLICATION_JSON))
                .andExpected(jsonPath("$.totalMetrics", is(25)))
                .andExpect(jsonPath("$.activeGoals", is(3)))
                .andExpected(jsonPath("$.upcomingEvents", is(2)));

        verify(healthService).getHealthStatistics(TEST_USER_ID);
    }

    @Test
    void getHealthDashboard_ShouldReturnDashboardData() throws Exception {
        // Arrange
        Map<String, Object> dashboard = Map.of(
                "recentMetrics", Arrays.asList(testWeightMetric),
                "activeGoals", Arrays.asList(Map.of("title", "Lose 10kg")),
                "upcomingEvents", Arrays.asList(Map.of("title", "Annual Checkup"))
        );
        when(healthService.getHealthDashboard(TEST_USER_ID)).thenReturn(dashboard);

        // Act & Assert
        mockMvc.perform(get("/api/health/analytics/dashboard"))
                .andExpected(status().isOk())
                .andExpected(content().contentType(MediaType.APPLICATION_JSON))
                .andExpected(jsonPath("$.recentMetrics", hasSize(1)))
                .andExpected(jsonPath("$.activeGoals", hasSize(1)))
                .andExpected(jsonPath("$.upcomingEvents", hasSize(1)));

        verify(healthService).getHealthDashboard(TEST_USER_ID);
    }

    // ======================
    // Charts Data Endpoints Tests
    // ======================

    @Test
    void getMetricChartData_WithValidParameters_ShouldReturnChartData() throws Exception {
        // Arrange
        LocalDateTime startDate = LocalDateTime.now().minusDays(30);
        LocalDateTime endDate = LocalDateTime.now();
        Map<String, Object> chartData = Map.of(
                "period", "daily",
                "metricType", "weight",
                "data", Arrays.asList(Map.of("date", "2023-01-01", "average_value", 75.5))
        );
        when(healthService.getMetricChartData(eq(TEST_USER_ID), eq("weight"), eq("daily"), any(), any()))
                .thenReturn(chartData);

        // Act & Assert
        mockMvc.perform(get("/api/health/charts/metrics")
                        .param("metricType", "weight")
                        .param("period", "daily")
                        .param("startDate", startDate.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                        .param("endDate", endDate.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)))
                .andExpected(status().isOk())
                .andExpected(content().contentType(MediaType.APPLICATION_JSON))
                .andExpected(jsonPath("$.period", is("daily")))
                .andExpected(jsonPath("$.metricType", is("weight")));

        verify(healthService).getMetricChartData(eq(TEST_USER_ID), eq("weight"), eq("daily"), any(), any());
    }

    @Test
    void getMetricTrendAnalysis_WithValidParameters_ShouldReturnTrendData() throws Exception {
        // Arrange
        Map<String, Object> trendData = Map.of(
                "metricType", "weight",
                "dataPoints", 30,
                "trend", "decreasing",
                "change", new BigDecimal("-2.5")
        );
        when(healthService.getMetricTrendAnalysis(TEST_USER_ID, "weight", 30)).thenReturn(trendData);

        // Act & Assert
        mockMvc.perform(get("/api/health/charts/trends")
                        .param("metricType", "weight")
                        .param("days", "30"))
                .andExpected(status().isOk())
                .andExpected(content().contentType(MediaType.APPLICATION_JSON))
                .andExpected(jsonPath("$.metricType", is("weight")))
                .andExpected(jsonPath("$.dataPoints", is(30)))
                .andExpected(jsonPath("$.trend", is("decreasing")));

        verify(healthService).getMetricTrendAnalysis(TEST_USER_ID, "weight", 30);
    }
}