package com.sportapp.controller;

import com.sportapp.entity.HealthEvent;
import com.sportapp.entity.HealthGoal;
import com.sportapp.entity.HealthMetric;
import com.sportapp.entity.HealthProfile;
import com.sportapp.service.HealthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * REST controller for health-related operations
 * All endpoints require authentication and use user ID from security context
 */
@RestController
@RequestMapping("/api/health")
@Validated
public class HealthController {

    @Autowired
    private HealthService healthService;

    // Temporary user ID for testing - in real implementation this would come from JWT token
    private final Long TEST_USER_ID = 1L;

    // ======================
    // Health Metrics Endpoints
    // ======================

    /**
     * GET /api/health/metrics - Get all health metrics for user
     */
    @GetMapping("/metrics")
    public ResponseEntity<List<HealthMetric>> getHealthMetrics(
            @RequestParam(required = false) String metricType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int limit) {

        List<HealthMetric> metrics;

        if (metricType != null && !metricType.trim().isEmpty()) {
            if (startDate != null && endDate != null) {
                metrics = healthService.getHealthMetricsInDateRange(TEST_USER_ID, startDate, endDate)
                    .stream()
                    .filter(m -> metricType.equals(m.getMetricType()))
                    .toList();
            } else {
                metrics = healthService.getHealthMetricsByType(TEST_USER_ID, metricType);
            }
        } else if (startDate != null && endDate != null) {
            metrics = healthService.getHealthMetricsInDateRange(TEST_USER_ID, startDate, endDate);
        } else if (limit > 0) {
            metrics = healthService.getRecentHealthMetrics(TEST_USER_ID, limit);
        } else {
            metrics = healthService.getUserHealthMetrics(TEST_USER_ID);
        }

        return ResponseEntity.ok(metrics);
    }

    /**
     * GET /api/health/metrics/{id} - Get specific health metric
     */
    @GetMapping("/metrics/{id}")
    public ResponseEntity<HealthMetric> getHealthMetric(@PathVariable @Positive Long id) {
        if (!healthService.doesUserOwnMetric(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        HealthMetric metric = healthService.getById(id);
        return metric != null ? ResponseEntity.ok(metric) : ResponseEntity.notFound().build();
    }

    /**
     * POST /api/health/metrics - Create new health metric
     */
    @PostMapping("/metrics")
    public ResponseEntity<HealthMetric> createHealthMetric(@Valid @RequestBody HealthMetric metric) {
        try {
            metric.setUserId(TEST_USER_ID);
            HealthMetric created = healthService.createHealthMetric(metric);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * PUT /api/health/metrics/{id} - Update health metric
     */
    @PutMapping("/metrics/{id}")
    public ResponseEntity<HealthMetric> updateHealthMetric(
            @PathVariable @Positive Long id,
            @Valid @RequestBody HealthMetric metric) {
        try {
            metric.setId(id);
            boolean updated = healthService.updateHealthMetric(metric, TEST_USER_ID);
            if (updated) {
                return ResponseEntity.ok(metric);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * DELETE /api/health/metrics/{id} - Delete health metric
     */
    @DeleteMapping("/metrics/{id}")
    public ResponseEntity<Void> deleteHealthMetric(@PathVariable @Positive Long id) {
        boolean deleted = healthService.deleteHealthMetric(id, TEST_USER_ID);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    /**
     * GET /api/health/metrics/latest/{metricType} - Get latest metric by type
     */
    @GetMapping("/metrics/latest/{metricType}")
    public ResponseEntity<HealthMetric> getLatestMetric(@PathVariable String metricType) {
        HealthMetric metric = healthService.getLatestMetricByType(TEST_USER_ID, metricType);
        return metric != null ? ResponseEntity.ok(metric) : ResponseEntity.notFound().build();
    }

    /**
     * GET /api/health/metrics/search - Search health metrics
     */
    @GetMapping("/metrics/search")
    public ResponseEntity<List<HealthMetric>> searchHealthMetrics(@RequestParam String q) {
        List<HealthMetric> metrics = healthService.searchHealthMetrics(TEST_USER_ID, q);
        return ResponseEntity.ok(metrics);
    }

    // ======================
    // Health Profile Endpoints
    // ======================

    /**
     * GET /api/health/profile - Get health profile
     */
    @GetMapping("/profile")
    public ResponseEntity<HealthProfile> getHealthProfile() {
        HealthProfile profile = healthService.getHealthProfile(TEST_USER_ID);
        return profile != null ? ResponseEntity.ok(profile) : ResponseEntity.notFound().build();
    }

    /**
     * POST /api/health/profile - Create or update health profile
     */
    @PostMapping("/profile")
    public ResponseEntity<HealthProfile> createOrUpdateHealthProfile(@Valid @RequestBody HealthProfile profile) {
        try {
            profile.setUserId(TEST_USER_ID);
            HealthProfile saved = healthService.createOrUpdateHealthProfile(profile);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * PUT /api/health/profile/emergency-contact - Update emergency contact
     */
    @PutMapping("/profile/emergency-contact")
    public ResponseEntity<Void> updateEmergencyContact(@RequestBody Map<String, String> contact) {
        boolean updated = healthService.updateEmergencyContact(
                TEST_USER_ID,
                contact.get("name"),
                contact.get("phone"),
                contact.get("relationship")
        );
        return updated ? ResponseEntity.ok().build() : ResponseEntity.badRequest().build();
    }

    /**
     * PUT /api/health/profile/doctor - Update doctor information
     */
    @PutMapping("/profile/doctor")
    public ResponseEntity<Void> updateDoctorInfo(@RequestBody Map<String, String> doctor) {
        boolean updated = healthService.updateDoctorInfo(
                TEST_USER_ID,
                doctor.get("name"),
                doctor.get("phone"),
                doctor.get("email")
        );
        return updated ? ResponseEntity.ok().build() : ResponseEntity.badRequest().build();
    }

    /**
     * PUT /api/health/profile/medical - Update medical information
     */
    @PutMapping("/profile/medical")
    public ResponseEntity<Void> updateMedicalInfo(@RequestBody Map<String, String> medical) {
        boolean updated = healthService.updateMedicalInfo(
                TEST_USER_ID,
                medical.get("conditions"),
                medical.get("allergies"),
                medical.get("medications"),
                medical.get("bloodType")
        );
        return updated ? ResponseEntity.ok().build() : ResponseEntity.badRequest().build();
    }

    /**
     * GET /api/health/profile/completeness - Get profile completeness score
     */
    @GetMapping("/profile/completeness")
    public ResponseEntity<Map<String, Integer>> getProfileCompleteness() {
        Integer score = healthService.getProfileCompletenessScore(TEST_USER_ID);
        return ResponseEntity.ok(Map.of("completenessScore", score != null ? score : 0));
    }

    // ======================
    // Health Goals Endpoints
    // ======================

    /**
     * GET /api/health/goals - Get health goals
     */
    @GetMapping("/goals")
    public ResponseEntity<List<HealthGoal>> getHealthGoals(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String goalType,
            @RequestParam(required = false) Integer priority) {

        List<HealthGoal> goals;

        if (status != null && !status.trim().isEmpty()) {
            goals = healthService.getHealthGoalsByType(TEST_USER_ID, status);
        } else if (goalType != null && !goalType.trim().isEmpty()) {
            goals = healthService.getHealthGoalsByType(TEST_USER_ID, goalType);
        } else {
            goals = healthService.getUserHealthGoals(TEST_USER_ID);
        }

        if (priority != null) {
            goals = goals.stream()
                    .filter(g -> priority.equals(g.getPriority()))
                    .toList();
        }

        return ResponseEntity.ok(goals);
    }

    /**
     * GET /api/health/goals/active - Get active health goals
     */
    @GetMapping("/goals/active")
    public ResponseEntity<List<HealthGoal>> getActiveHealthGoals() {
        List<HealthGoal> goals = healthService.getActiveHealthGoals(TEST_USER_ID);
        return ResponseEntity.ok(goals);
    }

    /**
     * GET /api/health/goals/{id} - Get specific health goal
     */
    @GetMapping("/goals/{id}")
    public ResponseEntity<HealthGoal> getHealthGoal(@PathVariable @Positive Long id) {
        if (!healthService.doesUserOwnGoal(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        HealthGoal goal = healthService.getById(id);
        return goal != null ? ResponseEntity.ok(goal) : ResponseEntity.notFound().build();
    }

    /**
     * POST /api/health/goals - Create new health goal
     */
    @PostMapping("/goals")
    public ResponseEntity<HealthGoal> createHealthGoal(@Valid @RequestBody HealthGoal goal) {
        try {
            goal.setUserId(TEST_USER_ID);
            HealthGoal created = healthService.createHealthGoal(goal);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * PUT /api/health/goals/{id} - Update health goal
     */
    @PutMapping("/goals/{id}")
    public ResponseEntity<HealthGoal> updateHealthGoal(
            @PathVariable @Positive Long id,
            @Valid @RequestBody HealthGoal goal) {
        try {
            goal.setId(id);
            boolean updated = healthService.updateHealthGoal(goal, TEST_USER_ID);
            if (updated) {
                return ResponseEntity.ok(goal);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * DELETE /api/health/goals/{id} - Delete health goal
     */
    @DeleteMapping("/goals/{id}")
    public ResponseEntity<Void> deleteHealthGoal(@PathVariable @Positive Long id) {
        boolean deleted = healthService.deleteHealthGoal(id, TEST_USER_ID);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    /**
     * PUT /api/health/goals/{id}/progress - Update goal progress
     */
    @PutMapping("/goals/{id}/progress")
    public ResponseEntity<Void> updateGoalProgress(
            @PathVariable @Positive Long id,
            @RequestBody Map<String, BigDecimal> progress) {
        boolean updated = healthService.updateGoalProgress(
                id,
                TEST_USER_ID,
                progress.get("currentValue"),
                progress.get("currentValueSecondary")
        );
        return updated ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    /**
     * GET /api/health/goals/due-soon - Get goals due soon
     */
    @GetMapping("/goals/due-soon")
    public ResponseEntity<List<HealthGoal>> getGoalsDueSoon(@RequestParam(defaultValue = "7") int days) {
        List<HealthGoal> goals = healthService.getGoalsDueSoon(TEST_USER_ID, days);
        return ResponseEntity.ok(goals);
    }

    /**
     * GET /api/health/goals/overdue - Get overdue goals
     */
    @GetMapping("/goals/overdue")
    public ResponseEntity<List<HealthGoal>> getOverdueGoals() {
        List<HealthGoal> goals = healthService.getOverdueGoals(TEST_USER_ID);
        return ResponseEntity.ok(goals);
    }

    // ======================
    // Health Events Endpoints
    // ======================

    /**
     * GET /api/health/events - Get health events
     */
    @GetMapping("/events")
    public ResponseEntity<List<HealthEvent>> getHealthEvents(
            @RequestParam(required = false) String eventType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        List<HealthEvent> events;

        if (eventType != null && !eventType.trim().isEmpty()) {
            events = healthService.getHealthEventsByType(TEST_USER_ID, eventType);
        } else if ("upcoming".equals(status)) {
            events = healthService.getUpcomingHealthEvents(TEST_USER_ID);
        } else {
            events = healthService.getUserHealthEvents(TEST_USER_ID);
        }

        // Apply date filtering if provided
        if (startDate != null && endDate != null) {
            events = events.stream()
                    .filter(e -> e.getEventDate().isAfter(startDate) && e.getEventDate().isBefore(endDate))
                    .toList();
        }

        return ResponseEntity.ok(events);
    }

    /**
     * GET /api/health/events/{id} - Get specific health event
     */
    @GetMapping("/events/{id}")
    public ResponseEntity<HealthEvent> getHealthEvent(@PathVariable @Positive Long id) {
        if (!healthService.doesUserOwnEvent(TEST_USER_ID, id)) {
            return ResponseEntity.notFound().build();
        }

        HealthEvent event = healthService.getById(id);
        return event != null ? ResponseEntity.ok(event) : ResponseEntity.notFound().build();
    }

    /**
     * POST /api/health/events - Create new health event
     */
    @PostMapping("/events")
    public ResponseEntity<HealthEvent> createHealthEvent(@Valid @RequestBody HealthEvent event) {
        try {
            event.setUserId(TEST_USER_ID);
            HealthEvent created = healthService.createHealthEvent(event);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * PUT /api/health/events/{id} - Update health event
     */
    @PutMapping("/events/{id}")
    public ResponseEntity<HealthEvent> updateHealthEvent(
            @PathVariable @Positive Long id,
            @Valid @RequestBody HealthEvent event) {
        try {
            event.setId(id);
            boolean updated = healthService.updateHealthEvent(event, TEST_USER_ID);
            if (updated) {
                return ResponseEntity.ok(event);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * DELETE /api/health/events/{id} - Delete health event
     */
    @DeleteMapping("/events/{id}")
    public ResponseEntity<Void> deleteHealthEvent(@PathVariable @Positive Long id) {
        boolean deleted = healthService.deleteHealthEvent(id, TEST_USER_ID);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    /**
     * PUT /api/health/events/{id}/complete - Complete health event
     */
    @PutMapping("/events/{id}/complete")
    public ResponseEntity<Void> completeHealthEvent(
            @PathVariable @Positive Long id,
            @RequestBody(required = false) Map<String, String> completion) {
        String notes = completion != null ? completion.get("notes") : null;
        boolean completed = healthService.completeHealthEvent(id, TEST_USER_ID, notes);
        return completed ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    /**
     * GET /api/health/events/follow-up - Get events requiring follow-up
     */
    @GetMapping("/events/follow-up")
    public ResponseEntity<List<HealthEvent>> getEventsRequiringFollowUp() {
        List<HealthEvent> events = healthService.getEventsRequiringFollowUp(TEST_USER_ID);
        return ResponseEntity.ok(events);
    }

    // ======================
    // Health Analytics Endpoints
    // ======================

    /**
     * GET /api/health/analytics/bmi - Calculate current BMI
     */
    @GetMapping("/analytics/bmi")
    public ResponseEntity<Map<String, Object>> getBMI() {
        BigDecimal bmi = healthService.calculateBMI(TEST_USER_ID);
        if (bmi == null) {
            return ResponseEntity.ok(Map.of("message", "Insufficient data for BMI calculation"));
        }

        String category = healthService.getBMICategory(bmi);
        return ResponseEntity.ok(Map.of(
                "bmi", bmi,
                "category", category
        ));
    }

    /**
     * GET /api/health/analytics/statistics - Get health statistics
     */
    @GetMapping("/analytics/statistics")
    public ResponseEntity<Map<String, Object>> getHealthStatistics() {
        Map<String, Object> stats = healthService.getHealthStatistics(TEST_USER_ID);
        return ResponseEntity.ok(stats);
    }

    /**
     * GET /api/health/analytics/dashboard - Get health dashboard data
     */
    @GetMapping("/analytics/dashboard")
    public ResponseEntity<Map<String, Object>> getHealthDashboard() {
        Map<String, Object> dashboard = healthService.getHealthDashboard(TEST_USER_ID);
        return ResponseEntity.ok(dashboard);
    }

    // ======================
    // Charts Data Endpoints
    // ======================

    /**
     * GET /api/health/charts/metrics - Get metric chart data
     */
    @GetMapping("/charts/metrics")
    public ResponseEntity<Map<String, Object>> getMetricChartData(
            @RequestParam @NotNull String metricType,
            @RequestParam(defaultValue = "daily") String period,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        Map<String, Object> chartData = healthService.getMetricChartData(
                TEST_USER_ID, metricType, period, startDate, endDate);
        return ResponseEntity.ok(chartData);
    }

    /**
     * GET /api/health/charts/trends - Get metric trend analysis
     */
    @GetMapping("/charts/trends")
    public ResponseEntity<Map<String, Object>> getMetricTrendAnalysis(
            @RequestParam @NotNull String metricType,
            @RequestParam(defaultValue = "30") int days) {

        Map<String, Object> trendAnalysis = healthService.getMetricTrendAnalysis(TEST_USER_ID, metricType, days);
        return ResponseEntity.ok(trendAnalysis);
    }
}