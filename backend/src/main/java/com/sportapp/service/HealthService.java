package com.sportapp.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.sportapp.entity.HealthEvent;
import com.sportapp.entity.HealthGoal;
import com.sportapp.entity.HealthMetric;
import com.sportapp.entity.HealthProfile;
import com.sportapp.mapper.HealthEventMapper;
import com.sportapp.mapper.HealthGoalMapper;
import com.sportapp.mapper.HealthMetricMapper;
import com.sportapp.mapper.HealthProfileMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service class for health-related operations
 */
@Service
@Transactional
public class HealthService extends ServiceImpl<HealthMetricMapper, HealthMetric> {

    @Autowired
    private HealthMetricMapper healthMetricMapper;

    @Autowired
    private HealthProfileMapper healthProfileMapper;

    @Autowired
    private HealthGoalMapper healthGoalMapper;

    @Autowired
    private HealthEventMapper healthEventMapper;

    // ======================
    // Health Metric Operations
    // ======================

    /**
     * Get all health metrics for a user
     */
    public List<HealthMetric> getUserHealthMetrics(Long userId) {
        return healthMetricMapper.selectList(new QueryWrapper<HealthMetric>()
                .eq("user_id", userId)
                .eq("deleted", 0)
                .orderByDesc("recorded_at"));
    }

    /**
     * Get health metrics by type
     */
    public List<HealthMetric> getHealthMetricsByType(Long userId, String metricType) {
        return healthMetricMapper.findByUserIdAndMetricType(userId, metricType);
    }

    /**
     * Get health metrics within date range
     */
    public List<HealthMetric> getHealthMetricsInDateRange(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        return healthMetricMapper.findByUserIdAndDateRange(userId, startDate, endDate);
    }

    /**
     * Get recent health metrics
     */
    public List<HealthMetric> getRecentHealthMetrics(Long userId, int limit) {
        return healthMetricMapper.findRecentByUserId(userId, limit);
    }

    /**
     * Get latest metric by type
     */
    public HealthMetric getLatestMetricByType(Long userId, String metricType) {
        return healthMetricMapper.findLatestByUserIdAndMetricType(userId, metricType);
    }

    /**
     * Create health metric
     */
    public HealthMetric createHealthMetric(HealthMetric metric) {
        healthMetricMapper.insert(metric);

        // Update related goals if applicable
        updateGoalProgressFromMetric(metric);

        return metric;
    }

    /**
     * Update health metric (only if belongs to user)
     */
    public boolean updateHealthMetric(HealthMetric metric, Long userId) {
        HealthMetric existing = healthMetricMapper.selectById(metric.getId());
        if (existing == null || !existing.getUserId().equals(userId)) {
            return false;
        }
        healthMetricMapper.updateById(metric);

        // Update related goals if applicable
        updateGoalProgressFromMetric(metric);

        return true;
    }

    /**
     * Delete health metric (only if belongs to user)
     */
    public boolean deleteHealthMetric(Long metricId, Long userId) {
        HealthMetric existing = healthMetricMapper.selectById(metricId);
        if (existing == null || !existing.getUserId().equals(userId)) {
            return false;
        }
        healthMetricMapper.deleteById(metricId);
        return true;
    }

    /**
     * Search health metrics
     */
    public List<HealthMetric> searchHealthMetrics(Long userId, String searchTerm) {
        return healthMetricMapper.searchByUserIdAndNotes(userId, "%" + searchTerm + "%");
    }

    // ======================
    // Health Profile Operations
    // ======================

    /**
     * Get health profile for user
     */
    public HealthProfile getHealthProfile(Long userId) {
        return healthProfileMapper.findByUserId(userId);
    }

    /**
     * Create or update health profile
     */
    public HealthProfile createOrUpdateHealthProfile(HealthProfile profile) {
        HealthProfile existing = healthProfileMapper.findByUserId(profile.getUserId());
        if (existing != null) {
            profile.setId(existing.getId());
            healthProfileMapper.updateById(profile);
        } else {
            healthProfileMapper.insert(profile);
        }
        return profile;
    }

    /**
     * Update emergency contact
     */
    public boolean updateEmergencyContact(Long userId, String contactName, String contactPhone, String relationship) {
        return healthProfileMapper.updateEmergencyContact(userId, contactName, contactPhone, relationship) > 0;
    }

    /**
     * Update doctor information
     */
    public boolean updateDoctorInfo(Long userId, String doctorName, String doctorPhone, String doctorEmail) {
        return healthProfileMapper.updateDoctorInfo(userId, doctorName, doctorPhone, doctorEmail) > 0;
    }

    /**
     * Update medical information
     */
    public boolean updateMedicalInfo(Long userId, String conditions, String allergies, String medications, String bloodType) {
        return healthProfileMapper.updateMedicalInfo(userId, conditions, allergies, medications, bloodType) > 0;
    }

    /**
     * Get profile completeness score
     */
    public Integer getProfileCompletenessScore(Long userId) {
        return healthProfileMapper.getProfileCompletenessScore(userId);
    }

    // ======================
    // Health Goal Operations
    // ======================

    /**
     * Get all health goals for user
     */
    public List<HealthGoal> getUserHealthGoals(Long userId) {
        return healthGoalMapper.findByUserId(userId);
    }

    /**
     * Get active health goals
     */
    public List<HealthGoal> getActiveHealthGoals(Long userId) {
        return healthGoalMapper.findActiveByUserId(userId);
    }

    /**
     * Get health goals by type
     */
    public List<HealthGoal> getHealthGoalsByType(Long userId, String goalType) {
        return healthGoalMapper.findByUserIdAndGoalType(userId, goalType);
    }

    /**
     * Create health goal
     */
    public HealthGoal createHealthGoal(HealthGoal goal) {
        // Set initial progress based on current metrics
        updateGoalCurrentValue(goal);
        healthGoalMapper.insert(goal);
        return goal;
    }

    /**
     * Update health goal
     */
    public boolean updateHealthGoal(HealthGoal goal, Long userId) {
        HealthGoal existing = healthGoalMapper.selectById(goal.getId());
        if (existing == null || !existing.getUserId().equals(userId)) {
            return false;
        }
        healthGoalMapper.updateById(goal);
        return true;
    }

    /**
     * Delete health goal
     */
    public boolean deleteHealthGoal(Long goalId, Long userId) {
        HealthGoal existing = healthGoalMapper.selectById(goalId);
        if (existing == null || !existing.getUserId().equals(userId)) {
            return false;
        }
        healthGoalMapper.deleteById(goalId);
        return true;
    }

    /**
     * Update goal progress
     */
    public boolean updateGoalProgress(Long goalId, Long userId, BigDecimal currentValue, BigDecimal currentValueSecondary) {
        HealthGoal goal = healthGoalMapper.selectById(goalId);
        if (goal == null || !goal.getUserId().equals(userId)) {
            return false;
        }

        BigDecimal completionPercentage = calculateCompletionPercentage(goal, currentValue, currentValueSecondary);

        boolean updated = healthGoalMapper.updateGoalProgress(goalId, userId, currentValue, currentValueSecondary,
                completionPercentage, LocalDateTime.now()) > 0;

        // Check if goal is completed
        if (completionPercentage.compareTo(BigDecimal.valueOf(100)) >= 0) {
            healthGoalMapper.updateGoalStatus(goalId, userId, "completed", LocalDateTime.now());
        }

        return updated;
    }

    /**
     * Get goals due soon
     */
    public List<HealthGoal> getGoalsDueSoon(Long userId, int days) {
        return healthGoalMapper.findDueSoon(userId, days);
    }

    /**
     * Get overdue goals
     */
    public List<HealthGoal> getOverdueGoals(Long userId) {
        return healthGoalMapper.findOverdue(userId);
    }

    // ======================
    // Health Event Operations
    // ======================

    /**
     * Get all health events for user
     */
    public List<HealthEvent> getUserHealthEvents(Long userId) {
        return healthEventMapper.findByUserId(userId);
    }

    /**
     * Get upcoming health events
     */
    public List<HealthEvent> getUpcomingHealthEvents(Long userId) {
        return healthEventMapper.findUpcomingByUserId(userId);
    }

    /**
     * Get health events by type
     */
    public List<HealthEvent> getHealthEventsByType(Long userId, String eventType) {
        return healthEventMapper.findByUserIdAndEventType(userId, eventType);
    }

    /**
     * Create health event
     */
    public HealthEvent createHealthEvent(HealthEvent event) {
        healthEventMapper.insert(event);
        return event;
    }

    /**
     * Update health event
     */
    public boolean updateHealthEvent(HealthEvent event, Long userId) {
        HealthEvent existing = healthEventMapper.selectById(event.getId());
        if (existing == null || !existing.getUserId().equals(userId)) {
            return false;
        }
        healthEventMapper.updateById(event);
        return true;
    }

    /**
     * Delete health event
     */
    public boolean deleteHealthEvent(Long eventId, Long userId) {
        HealthEvent existing = healthEventMapper.selectById(eventId);
        if (existing == null || !existing.getUserId().equals(userId)) {
            return false;
        }
        healthEventMapper.deleteById(eventId);
        return true;
    }

    /**
     * Get events requiring follow-up
     */
    public List<HealthEvent> getEventsRequiringFollowUp(Long userId) {
        return healthEventMapper.findRequiringFollowUp(userId);
    }

    /**
     * Complete health event
     */
    public boolean completeHealthEvent(Long eventId, Long userId, String notes) {
        HealthEvent event = healthEventMapper.selectById(eventId);
        if (event == null || !event.getUserId().equals(userId)) {
            return false;
        }

        event.setStatus("completed");
        event.setCompletedAt(LocalDateTime.now());
        if (notes != null) {
            event.setNotes(notes);
        }

        return healthEventMapper.updateById(event) > 0;
    }

    // ======================
    // Health Calculations and Analytics
    // ======================

    /**
     * Calculate BMI from latest weight and profile height
     */
    public BigDecimal calculateBMI(Long userId) {
        Map<String, Object> data = healthMetricMapper.getBMICalculationData(userId);
        if (data == null || data.get("weight") == null || data.get("height") == null) {
            return null;
        }

        BigDecimal weight = (BigDecimal) data.get("weight");
        BigDecimal height = (BigDecimal) data.get("height");

        // BMI = weight (kg) / (height (m))^2
        BigDecimal heightInMeters = height.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
        BigDecimal heightSquared = heightInMeters.multiply(heightInMeters);

        return weight.divide(heightSquared, 2, RoundingMode.HALF_UP);
    }

    /**
     * Get BMI category
     */
    public String getBMICategory(BigDecimal bmi) {
        if (bmi == null) return "Unknown";

        if (bmi.compareTo(BigDecimal.valueOf(18.5)) < 0) {
            return "Underweight";
        } else if (bmi.compareTo(BigDecimal.valueOf(25)) < 0) {
            return "Normal weight";
        } else if (bmi.compareTo(BigDecimal.valueOf(30)) < 0) {
            return "Overweight";
        } else {
            return "Obese";
        }
    }

    /**
     * Get health statistics for user
     */
    public Map<String, Object> getHealthStatistics(Long userId) {
        Map<String, Object> stats = new HashMap<>();

        // Basic counts
        int totalMetrics = healthMetricMapper.countByUserId(userId);
        int activeGoals = healthGoalMapper.countActiveGoals(userId);
        int upcomingEvents = healthEventMapper.countByUserIdAndStatus(userId, "scheduled");

        stats.put("totalMetrics", totalMetrics);
        stats.put("activeGoals", activeGoals);
        stats.put("upcomingEvents", upcomingEvents);

        // BMI calculation
        BigDecimal bmi = calculateBMI(userId);
        if (bmi != null) {
            stats.put("bmi", bmi);
            stats.put("bmiCategory", getBMICategory(bmi));
        }

        // Latest metrics summary
        List<Map<String, Object>> latestMetrics = healthMetricMapper.getLatestMetricsSummary(userId);
        stats.put("latestMetrics", latestMetrics);

        // Goal statistics
        Map<String, Object> goalStats = healthGoalMapper.getGoalStatsByUserId(userId);
        stats.put("goalStatistics", goalStats);

        return stats;
    }

    /**
     * Get chart data for specific metric
     */
    public Map<String, Object> getMetricChartData(Long userId, String metricType, String period,
                                                 LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> chartData = new HashMap<>();
        List<Map<String, Object>> data;

        switch (period.toLowerCase()) {
            case "daily":
                data = healthMetricMapper.getMetricStatsByDay(userId, metricType, startDate, endDate);
                break;
            case "weekly":
                data = healthMetricMapper.getMetricStatsByWeek(userId, metricType, startDate, endDate);
                break;
            case "monthly":
                data = healthMetricMapper.getMetricStatsByMonth(userId, metricType, startDate, endDate);
                break;
            default:
                data = healthMetricMapper.getMetricStatsByDay(userId, metricType, startDate, endDate);
        }

        chartData.put("period", period);
        chartData.put("metricType", metricType);
        chartData.put("data", data);
        chartData.put("startDate", startDate);
        chartData.put("endDate", endDate);

        return chartData;
    }

    /**
     * Get trend analysis for metric
     */
    public Map<String, Object> getMetricTrendAnalysis(Long userId, String metricType, int days) {
        List<Map<String, Object>> trendData = healthMetricMapper.getMetricTrendData(userId, metricType, days);

        Map<String, Object> analysis = new HashMap<>();
        analysis.put("metricType", metricType);
        analysis.put("dataPoints", trendData.size());

        if (trendData.size() >= 2) {
            BigDecimal firstValue = (BigDecimal) trendData.get(trendData.size() - 1).get("value");
            BigDecimal lastValue = (BigDecimal) trendData.get(0).get("value");

            if (firstValue != null && lastValue != null) {
                BigDecimal change = lastValue.subtract(firstValue);
                BigDecimal percentChange = firstValue.compareTo(BigDecimal.ZERO) != 0 ?
                    change.divide(firstValue, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) :
                    BigDecimal.ZERO;

                analysis.put("change", change);
                analysis.put("percentChange", percentChange);
                analysis.put("trend", change.compareTo(BigDecimal.ZERO) > 0 ? "increasing" :
                            change.compareTo(BigDecimal.ZERO) < 0 ? "decreasing" : "stable");
            }
        }

        analysis.put("data", trendData);
        return analysis;
    }

    /**
     * Get health dashboard data
     */
    public Map<String, Object> getHealthDashboard(Long userId) {
        Map<String, Object> dashboard = new HashMap<>();

        // Recent metrics
        List<HealthMetric> recentMetrics = getRecentHealthMetrics(userId, 5);
        dashboard.put("recentMetrics", recentMetrics);

        // Active goals summary
        List<Map<String, Object>> goalsSummary = healthGoalMapper.getDashboardSummary(userId, 3);
        dashboard.put("activeGoals", goalsSummary);

        // Upcoming events
        List<Map<String, Object>> calendarEvents = healthEventMapper.getCalendarEvents(userId);
        dashboard.put("upcomingEvents", calendarEvents);

        // Health statistics
        Map<String, Object> stats = getHealthStatistics(userId);
        dashboard.put("statistics", stats);

        // Goals due soon
        List<HealthGoal> goalsDueSoon = getGoalsDueSoon(userId, 7);
        dashboard.put("goalsDueSoon", goalsDueSoon);

        // Profile completeness
        Integer completeness = getProfileCompletenessScore(userId);
        dashboard.put("profileCompleteness", completeness);

        return dashboard;
    }

    // ======================
    // Helper Methods
    // ======================

    /**
     * Update goal progress based on new metric
     */
    private void updateGoalProgressFromMetric(HealthMetric metric) {
        List<HealthGoal> relatedGoals = healthGoalMapper.findByUserIdAndGoalType(metric.getUserId(), metric.getMetricType());

        for (HealthGoal goal : relatedGoals) {
            if ("active".equals(goal.getStatus())) {
                BigDecimal completionPercentage = calculateCompletionPercentage(goal, metric.getValue(), metric.getValueSecondary());

                healthGoalMapper.updateGoalProgress(goal.getId(), metric.getUserId(),
                    metric.getValue(), metric.getValueSecondary(), completionPercentage, LocalDateTime.now());

                // Check if goal is completed
                if (completionPercentage.compareTo(BigDecimal.valueOf(100)) >= 0) {
                    healthGoalMapper.updateGoalStatus(goal.getId(), metric.getUserId(), "completed", LocalDateTime.now());
                }
            }
        }
    }

    /**
     * Calculate completion percentage for a goal
     */
    private BigDecimal calculateCompletionPercentage(HealthGoal goal, BigDecimal currentValue, BigDecimal currentValueSecondary) {
        if (currentValue == null || goal.getTargetValue() == null) {
            return BigDecimal.ZERO;
        }

        BigDecimal percentage;

        // For weight loss goals, lower current value means higher completion
        if ("weight_loss".equals(goal.getGoalType())) {
            BigDecimal startValue = goal.getCurrentValue() != null ? goal.getCurrentValue() : currentValue.add(goal.getTargetValue());
            BigDecimal progress = startValue.subtract(currentValue);
            BigDecimal target = startValue.subtract(goal.getTargetValue());

            percentage = target.compareTo(BigDecimal.ZERO) != 0 ?
                progress.divide(target, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) :
                BigDecimal.ZERO;
        } else {
            // For other goals, progress towards target value
            percentage = goal.getTargetValue().compareTo(BigDecimal.ZERO) != 0 ?
                currentValue.divide(goal.getTargetValue(), 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) :
                BigDecimal.ZERO;
        }

        // Ensure percentage is between 0 and 100
        if (percentage.compareTo(BigDecimal.ZERO) < 0) {
            percentage = BigDecimal.ZERO;
        } else if (percentage.compareTo(BigDecimal.valueOf(100)) > 0) {
            percentage = BigDecimal.valueOf(100);
        }

        return percentage.setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Set initial goal current value based on existing metrics
     */
    private void updateGoalCurrentValue(HealthGoal goal) {
        if (goal.getGoalType() != null && !"custom".equals(goal.getGoalType())) {
            HealthMetric latestMetric = getLatestMetricByType(goal.getUserId(), goal.getGoalType());
            if (latestMetric != null) {
                goal.setCurrentValue(latestMetric.getValue());
                goal.setCurrentValueSecondary(latestMetric.getValueSecondary());

                BigDecimal completionPercentage = calculateCompletionPercentage(goal,
                    latestMetric.getValue(), latestMetric.getValueSecondary());
                goal.setCompletionPercentage(completionPercentage);
            }
        }
    }

    // ======================
    // Validation Methods
    // ======================

    /**
     * Check if user owns health metric
     */
    public boolean doesUserOwnMetric(Long userId, Long metricId) {
        HealthMetric metric = healthMetricMapper.selectById(metricId);
        return metric != null && metric.getUserId().equals(userId);
    }

    /**
     * Check if user owns health goal
     */
    public boolean doesUserOwnGoal(Long userId, Long goalId) {
        HealthGoal goal = healthGoalMapper.selectById(goalId);
        return goal != null && goal.getUserId().equals(userId);
    }

    /**
     * Check if user owns health event
     */
    public boolean doesUserOwnEvent(Long userId, Long eventId) {
        HealthEvent event = healthEventMapper.selectById(eventId);
        return event != null && event.getUserId().equals(userId);
    }
}