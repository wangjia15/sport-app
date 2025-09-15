package com.sportapp.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.sportapp.entity.LocationData;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.mapper.LocationDataMapper;
import com.sportapp.mapper.ExerciseSessionMapper;
import com.sportapp.utils.GpsUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for real-time GPS tracking management and location data processing
 */
@Service
public class LocationService extends ServiceImpl<LocationDataMapper, LocationData> {

    @Autowired
    private ExerciseSessionMapper exerciseSessionMapper;

    // Configuration constants
    private static final double GPS_ACCURACY_THRESHOLD = 20.0; // meters
    private static final double MIN_DISTANCE_THRESHOLD = 5.0; // meters between points
    private static final long MIN_TIME_THRESHOLD = 2000; // milliseconds between points
    private static final double MAX_SPEED_THRESHOLD = 50.0; // m/s (180 km/h)
    private static final int MAX_LOCATION_HISTORY = 1000; // maximum points to keep in memory

    /**
     * Start GPS tracking for an exercise session
     */
    @Transactional
    public LocationData startTracking(Long userId, Long exerciseSessionId, BigDecimal latitude,
                                     BigDecimal longitude, BigDecimal altitude, BigDecimal accuracy) {
        // Validate exercise session exists and belongs to user
        ExerciseSession session = exerciseSessionMapper.selectById(exerciseSessionId);
        if (session == null || !session.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Invalid exercise session");
        }

        // Create initial location data
        LocationData locationData = new LocationData(
            userId, exerciseSessionId, latitude, longitude, altitude, accuracy, LocalDateTime.now()
        );

        // Validate GPS coordinates
        if (!locationData.hasValidCoordinates()) {
            throw new IllegalArgumentException("Invalid GPS coordinates");
        }

        // Check GPS accuracy
        if (!locationData.hasGoodAccuracy(GPS_ACCURACY_THRESHOLD)) {
            // Still save but mark as low accuracy
            locationData.setIsEncrypted(false); // Could implement encryption here
        }

        // Save to database
        save(locationData);

        return locationData;
    }

    /**
     * Record a GPS location point during tracking
     */
    @Transactional
    public LocationData recordLocation(Long userId, Long exerciseSessionId, BigDecimal latitude,
                                      BigDecimal longitude, BigDecimal altitude, BigDecimal accuracy,
                                      BigDecimal speed, BigDecimal heading, Integer heartRate) {
        // Validate exercise session
        ExerciseSession session = exerciseSessionMapper.selectById(exerciseSessionId);
        if (session == null || !session.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Invalid exercise session");
        }

        // Check if session is active
        if (!"in_progress".equals(session.getStatus())) {
            throw new IllegalArgumentException("Exercise session is not active");
        }

        // Create location data with all details
        LocationData locationData = new LocationData(
            userId, exerciseSessionId, latitude, longitude, altitude, accuracy,
            speed, heading, LocalDateTime.now(), heartRate
        );

        // Validate GPS coordinates
        if (!locationData.hasValidCoordinates()) {
            throw new IllegalArgumentException("Invalid GPS coordinates");
        }

        // Get last recorded location for filtering
        LocationData lastLocation = getLastLocationForSession(exerciseSessionId);

        // Apply filters to reduce noise and redundant data
        if (shouldRecordLocation(locationData, lastLocation)) {
            save(locationData);
            return locationData;
        }

        return lastLocation; // Return last valid location if current is filtered out
    }

    /**
     * Stop GPS tracking for an exercise session
     */
    @Transactional
    public void stopTracking(Long userId, Long exerciseSessionId) {
        // Validate exercise session
        ExerciseSession session = exerciseSessionMapper.selectById(exerciseSessionId);
        if (session == null || !session.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Invalid exercise session");
        }

        // No additional processing needed - location recording stops naturally
        // Route generation will be handled by RouteService
    }

    /**
     * Get all location data for an exercise session
     */
    public List<LocationData> getLocationHistory(Long exerciseSessionId) {
        QueryWrapper<LocationData> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("exercise_session_id", exerciseSessionId)
                   .orderByAsc("timestamp");
        return list(queryWrapper);
    }

    /**
     * Get location data with pagination
     */
    public List<LocationData> getLocationHistory(Long exerciseSessionId, int offset, int limit) {
        QueryWrapper<LocationData> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("exercise_session_id", exerciseSessionId)
                   .orderByAsc("timestamp")
                   .last("LIMIT " + offset + ", " + limit);
        return list(queryWrapper);
    }

    /**
     * Get recent location data for real-time tracking
     */
    public List<LocationData> getRecentLocations(Long exerciseSessionId, int minutes) {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(minutes);
        QueryWrapper<LocationData> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("exercise_session_id", exerciseSessionId)
                   .ge("timestamp", cutoff)
                   .orderByDesc("timestamp");
        return list(queryWrapper);
    }

    /**
     * Get current location (most recent) for an exercise session
     */
    public LocationData getCurrentLocation(Long exerciseSessionId) {
        QueryWrapper<LocationData> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("exercise_session_id", exerciseSessionId)
                   .orderByDesc("timestamp")
                   .last("LIMIT 1");
        List<LocationData> locations = list(queryWrapper);
        return locations.isEmpty() ? null : locations.get(0);
    }

    /**
     * Get last recorded location for session (for filtering)
     */
    private LocationData getLastLocationForSession(Long exerciseSessionId) {
        return getCurrentLocation(exerciseSessionId);
    }

    /**
     * Filter location data to reduce noise and storage
     */
    private boolean shouldRecordLocation(LocationData newLocation, LocationData lastLocation) {
        if (lastLocation == null) {
            return true; // Always record first location
        }

        // Check GPS accuracy
        if (!newLocation.hasGoodAccuracy(GPS_ACCURACY_THRESHOLD)) {
            return false; // Skip inaccurate readings
        }

        // Check time threshold
        if (newLocation.getTimestamp() != null && lastLocation.getTimestamp() != null) {
            long timeDiff = java.time.Duration.between(lastLocation.getTimestamp(), newLocation.getTimestamp()).toMillis();
            if (timeDiff < MIN_TIME_THRESHOLD) {
                return false; // Too frequent updates
            }
        }

        // Check distance threshold
        BigDecimal distance = GpsUtils.calculateDistance(lastLocation, newLocation);
        if (distance.doubleValue() < MIN_DISTANCE_THRESHOLD) {
            return false; // Too close to last point
        }

        // Check speed for reasonableness
        if (newLocation.getSpeed() != null && newLocation.getSpeed().doubleValue() > MAX_SPEED_THRESHOLD) {
            return false; // Unrealistic speed
        }

        return true; // Location passes all filters
    }

    /**
     * Get filtered location data with good GPS accuracy
     */
    public List<LocationData> getAccurateLocations(Long exerciseSessionId, double maxAccuracy) {
        QueryWrapper<LocationData> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("exercise_session_id", exerciseSessionId)
                   .le("accuracy", maxAccuracy)
                   .orderByAsc("timestamp");
        return list(queryWrapper);
    }

    /**
     * Calculate total distance traveled in session
     */
    public BigDecimal calculateTotalDistance(Long exerciseSessionId) {
        List<LocationData> locations = getLocationHistory(exerciseSessionId);
        if (locations.size() < 2) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalDistance = BigDecimal.ZERO;
        for (int i = 1; i < locations.size(); i++) {
            BigDecimal segmentDistance = GpsUtils.calculateDistance(locations.get(i - 1), locations.get(i));
            totalDistance = totalDistance.add(segmentDistance);
        }

        return totalDistance;
    }

    /**
     * Calculate average speed for session
     */
    public BigDecimal calculateAverageSpeed(Long exerciseSessionId) {
        List<LocationData> locations = getLocationHistory(exerciseSessionId);
        if (locations.size() < 2) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalDistance = calculateTotalDistance(exerciseSessionId);
        LocationData firstLocation = locations.get(0);
        LocationData lastLocation = locations.get(locations.size() - 1);

        if (firstLocation.getTimestamp() != null && lastLocation.getTimestamp() != null) {
            long totalTimeSeconds = java.time.Duration.between(firstLocation.getTimestamp(), lastLocation.getTimestamp()).getSeconds();
            if (totalTimeSeconds > 0) {
                return totalDistance.divide(BigDecimal.valueOf(totalTimeSeconds), 8, BigDecimal.ROUND_HALF_UP);
            }
        }

        return BigDecimal.ZERO;
    }

    /**
     * Get location statistics for session
     */
    public LocationStatistics getLocationStatistics(Long exerciseSessionId) {
        List<LocationData> locations = getLocationHistory(exerciseSessionId);
        if (locations.isEmpty()) {
            return new LocationStatistics();
        }

        LocationStatistics stats = new LocationStatistics();
        stats.totalPoints = locations.size();
        stats.totalDistance = calculateTotalDistance(exerciseSessionId);
        stats.averageSpeed = calculateAverageSpeed(exerciseSessionId);

        // Calculate accuracy statistics
        List<BigDecimal> accuracies = locations.stream()
                .map(LocationData::getAccuracy)
                .filter(acc -> acc != null)
                .collect(Collectors.toList());

        if (!accuracies.isEmpty()) {
            stats.averageAccuracy = accuracies.stream()
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(accuracies.size()), 2, BigDecimal.ROUND_HALF_UP);
            stats.bestAccuracy = accuracies.stream().min(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
            stats.worstAccuracy = accuracies.stream().max(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
        }

        // Calculate altitude statistics
        List<BigDecimal> altitudes = locations.stream()
                .map(LocationData::getAltitude)
                .filter(alt -> alt != null)
                .collect(Collectors.toList());

        if (!altitudes.isEmpty()) {
            stats.minAltitude = altitudes.stream().min(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
            stats.maxAltitude = altitudes.stream().max(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
            stats.elevationGain = GpsUtils.calculateTotalElevationGain(
                locations.stream().map(this::locationToRoutePoint).collect(Collectors.toList())
            );
        }

        // Time statistics
        if (locations.size() >= 2) {
            stats.startTime = locations.get(0).getTimestamp();
            stats.endTime = locations.get(locations.size() - 1).getTimestamp();
            if (stats.startTime != null && stats.endTime != null) {
                stats.totalDuration = java.time.Duration.between(stats.startTime, stats.endTime).getSeconds();
            }
        }

        return stats;
    }

    /**
     * Helper method to convert LocationData to RoutePoint for calculations
     */
    private com.sportapp.entity.RoutePoint locationToRoutePoint(LocationData location) {
        com.sportapp.entity.RoutePoint point = new com.sportapp.entity.RoutePoint();
        point.setLatitude(location.getLatitude());
        point.setLongitude(location.getLongitude());
        point.setAltitude(location.getAltitude());
        point.setTimestamp(location.getTimestamp());
        return point;
    }

    /**
     * Clean up old location data for privacy and storage optimization
     */
    @Transactional
    public void cleanupOldLocationData(int daysToKeep) {
        LocalDateTime cutoff = LocalDateTime.now().minusDays(daysToKeep);
        QueryWrapper<LocationData> queryWrapper = new QueryWrapper<>();
        queryWrapper.lt("created_at", cutoff);

        // Soft delete old location data
        List<LocationData> oldData = list(queryWrapper);
        for (LocationData location : oldData) {
            location.setDeleted(1);
            updateById(location);
        }
    }

    /**
     * Get locations by user with privacy filtering
     */
    public List<LocationData> getUserLocations(Long userId, LocalDateTime startDate, LocalDateTime endDate, boolean includeEncrypted) {
        QueryWrapper<LocationData> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("user_id", userId)
                   .ge("timestamp", startDate)
                   .le("timestamp", endDate);

        if (!includeEncrypted) {
            queryWrapper.eq("is_encrypted", false);
        }

        queryWrapper.orderByDesc("timestamp");
        return list(queryWrapper);
    }

    /**
     * Check if user has any active tracking sessions
     */
    public boolean hasActiveTracking(Long userId) {
        // Check for in-progress exercise sessions
        List<ExerciseSession> activeSessions = exerciseSessionMapper.findByUserIdAndStatus(userId, "in_progress");
        return !activeSessions.isEmpty();
    }

    /**
     * Inner class for location statistics
     */
    public static class LocationStatistics {
        public Integer totalPoints = 0;
        public BigDecimal totalDistance = BigDecimal.ZERO;
        public BigDecimal averageSpeed = BigDecimal.ZERO;
        public BigDecimal averageAccuracy = BigDecimal.ZERO;
        public BigDecimal bestAccuracy = BigDecimal.ZERO;
        public BigDecimal worstAccuracy = BigDecimal.ZERO;
        public BigDecimal minAltitude = BigDecimal.ZERO;
        public BigDecimal maxAltitude = BigDecimal.ZERO;
        public BigDecimal elevationGain = BigDecimal.ZERO;
        public LocalDateTime startTime;
        public LocalDateTime endTime;
        public Long totalDuration = 0L; // seconds

        // Getters and setters
        public Integer getTotalPoints() { return totalPoints; }
        public void setTotalPoints(Integer totalPoints) { this.totalPoints = totalPoints; }
        public BigDecimal getTotalDistance() { return totalDistance; }
        public void setTotalDistance(BigDecimal totalDistance) { this.totalDistance = totalDistance; }
        public BigDecimal getAverageSpeed() { return averageSpeed; }
        public void setAverageSpeed(BigDecimal averageSpeed) { this.averageSpeed = averageSpeed; }
        public BigDecimal getAverageAccuracy() { return averageAccuracy; }
        public void setAverageAccuracy(BigDecimal averageAccuracy) { this.averageAccuracy = averageAccuracy; }
        public BigDecimal getBestAccuracy() { return bestAccuracy; }
        public void setBestAccuracy(BigDecimal bestAccuracy) { this.bestAccuracy = bestAccuracy; }
        public BigDecimal getWorstAccuracy() { return worstAccuracy; }
        public void setWorstAccuracy(BigDecimal worstAccuracy) { this.worstAccuracy = worstAccuracy; }
        public BigDecimal getMinAltitude() { return minAltitude; }
        public void setMinAltitude(BigDecimal minAltitude) { this.minAltitude = minAltitude; }
        public BigDecimal getMaxAltitude() { return maxAltitude; }
        public void setMaxAltitude(BigDecimal maxAltitude) { this.maxAltitude = maxAltitude; }
        public BigDecimal getElevationGain() { return elevationGain; }
        public void setElevationGain(BigDecimal elevationGain) { this.elevationGain = elevationGain; }
        public LocalDateTime getStartTime() { return startTime; }
        public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
        public LocalDateTime getEndTime() { return endTime; }
        public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
        public Long getTotalDuration() { return totalDuration; }
        public void setTotalDuration(Long totalDuration) { this.totalDuration = totalDuration; }
    }
}

// Note: LocationDataMapper interface will need to be created if not already existing
interface LocationDataMapper extends com.baomidou.mybatisplus.core.mapper.BaseMapper<LocationData> {
    // Additional custom queries can be defined here if needed
}