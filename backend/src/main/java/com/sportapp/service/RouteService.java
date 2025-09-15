package com.sportapp.service;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.sportapp.entity.Route;
import com.sportapp.entity.RoutePoint;
import com.sportapp.entity.LocationData;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.mapper.RouteMapper;
import com.sportapp.mapper.RoutePointMapper;
import com.sportapp.mapper.ExerciseSessionMapper;
import com.sportapp.utils.GpsUtils;
import com.sportapp.utils.RouteCompressionUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.stream.Collectors;

/**
 * Service for route recording, storage, and retrieval with compression and analysis
 */
@Service
public class RouteService extends ServiceImpl<RouteMapper, Route> {

    @Autowired
    private RoutePointMapper routePointMapper;

    @Autowired
    private ExerciseSessionMapper exerciseSessionMapper;

    @Autowired
    private LocationService locationService;

    // Configuration constants
    private static final int MAX_ROUTE_POINTS = 10000; // Maximum points before compression
    private static final double DEFAULT_COMPRESSION_EPSILON = 5.0; // meters
    private static final int ELEVATION_PROFILE_SAMPLES = 100; // points for elevation profile

    /**
     * Start recording a new route for an exercise session
     */
    @Transactional
    public Route startRouteRecording(Long userId, Long exerciseSessionId, String routeName,
                                   BigDecimal startLatitude, BigDecimal startLongitude) {
        // Validate exercise session
        ExerciseSession session = exerciseSessionMapper.selectById(exerciseSessionId);
        if (session == null || !session.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Invalid exercise session");
        }

        // Check if route already exists for this session
        List<Route> existingRoutes = getRouteMapper().findByExerciseSessionId(exerciseSessionId);
        if (!existingRoutes.isEmpty()) {
            throw new IllegalArgumentException("Route already exists for this exercise session");
        }

        // Create new route
        Route route = new Route(userId, exerciseSessionId, routeName, LocalDateTime.now(),
                              startLatitude, startLongitude);

        // Save route
        save(route);

        return route;
    }

    /**
     * Add GPS points to a route from location data
     */
    @Transactional
    public void addLocationDataToRoute(Long routeId, List<LocationData> locationData) {
        Route route = getById(routeId);
        if (route == null) {
            throw new IllegalArgumentException("Route not found");
        }

        if (route.isCompleted()) {
            throw new IllegalArgumentException("Cannot add points to completed route");
        }

        // Convert location data to route points
        List<RoutePoint> routePoints = new ArrayList<>();
        int currentPointOrder = routePointMapper.countByRouteId(routeId);

        for (LocationData location : locationData) {
            RoutePoint routePoint = new RoutePoint(
                routeId, currentPointOrder++,
                location.getLatitude(), location.getLongitude(), location.getAltitude(),
                location.getAccuracy(), location.getSpeed(), location.getHeading(),
                location.getTimestamp(), BigDecimal.ZERO
            );

            if (location.getHeartRate() != null) {
                routePoint.setHeartRate(location.getHeartRate());
            }

            routePoints.add(routePoint);
        }

        // Calculate cumulative distances and elevation gains
        calculateRouteMetrics(routePoints);

        // Batch insert route points
        if (!routePoints.isEmpty()) {
            routePointMapper.insertBatch(routePoints);
        }

        // Update route point count
        route.setTotalPoints(routePointMapper.countByRouteId(routeId));
        updateById(route);

        // Apply compression if too many points
        if (route.getTotalPoints() > MAX_ROUTE_POINTS) {
            compressRoute(routeId);
        }
    }

    /**
     * Complete route recording and calculate final statistics
     */
    @Transactional
    public Route completeRouteRecording(Long routeId, BigDecimal endLatitude, BigDecimal endLongitude) {
        Route route = getById(routeId);
        if (route == null) {
            throw new IllegalArgumentException("Route not found");
        }

        if (route.isCompleted()) {
            throw new IllegalArgumentException("Route is already completed");
        }

        // Get all route points for final calculations
        List<RoutePoint> allPoints = routePointMapper.findByRouteId(routeId);
        if (allPoints.isEmpty()) {
            throw new IllegalArgumentException("No route points found");
        }

        // Calculate final route statistics
        RouteStatistics stats = calculateRouteStatistics(allPoints);

        // Update route with completion data
        route.setEndTime(LocalDateTime.now());
        route.setEndLatitude(endLatitude);
        route.setEndLongitude(endLongitude);
        route.setTotalDistance(stats.totalDistance);
        route.setTotalDuration(stats.totalDurationSeconds);
        route.setTotalElevationGain(stats.totalElevationGain);
        route.setTotalElevationLoss(stats.totalElevationLoss);
        route.setMaxSpeed(stats.maxSpeed);
        route.setAvgSpeed(stats.avgSpeed);
        route.setMinAltitude(stats.minAltitude);
        route.setMaxAltitude(stats.maxAltitude);
        route.setTotalPoints(allPoints.size());

        // Apply final compression
        List<RoutePoint> compressedPoints = compressRoute(routeId);
        route.setCompressedPoints(compressedPoints.size());
        route.setCompressionRatio(RouteCompressionUtils.calculateCompressionRatio(
            allPoints.size(), compressedPoints.size()));

        // Save updated route
        updateById(route);

        return route;
    }

    /**
     * Compress route points for efficient storage
     */
    @Transactional
    public List<RoutePoint> compressRoute(Long routeId) {
        List<RoutePoint> originalPoints = routePointMapper.findByRouteId(routeId);
        if (originalPoints.size() <= 2) {
            return originalPoints; // No compression needed for very short routes
        }

        // Apply compression with activity-specific settings
        Route route = getById(routeId);
        RouteCompressionUtils.CompressionSettings settings = getCompressionSettings(route);
        List<RoutePoint> compressedPoints = RouteCompressionUtils.compressRoute(originalPoints, settings);

        // Delete old compressed points
        routePointMapper.deleteCompressedByRouteId(routeId);

        // Insert new compressed points
        if (!compressedPoints.isEmpty()) {
            routePointMapper.insertBatch(compressedPoints);
        }

        return compressedPoints;
    }

    /**
     * Get compression settings based on route characteristics
     */
    private RouteCompressionUtils.CompressionSettings getCompressionSettings(Route route) {
        // Determine activity type based on route characteristics
        if (route.getTags() != null) {
            String tags = route.getTags().toLowerCase();
            if (tags.contains("running")) {
                return RouteCompressionUtils.CompressionSettings.forRunning();
            } else if (tags.contains("cycling")) {
                return RouteCompressionUtils.CompressionSettings.forCycling();
            } else if (tags.contains("hiking")) {
                return RouteCompressionUtils.CompressionSettings.forHiking();
            } else if (tags.contains("driving")) {
                return RouteCompressionUtils.CompressionSettings.forDriving();
            }
        }

        // Default to running settings
        return RouteCompressionUtils.CompressionSettings.forRunning();
    }

    /**
     * Calculate cumulative metrics for route points
     */
    private void calculateRouteMetrics(List<RoutePoint> routePoints) {
        if (routePoints.isEmpty()) {
            return;
        }

        BigDecimal cumulativeDistance = BigDecimal.ZERO;
        BigDecimal cumulativeElevationGain = BigDecimal.ZERO;

        // First point starts at zero
        routePoints.get(0).setDistanceFromStart(BigDecimal.ZERO);
        routePoints.get(0).setElevationGain(BigDecimal.ZERO);

        // Calculate cumulative values for subsequent points
        for (int i = 1; i < routePoints.size(); i++) {
            RoutePoint current = routePoints.get(i);
            RoutePoint previous = routePoints.get(i - 1);

            // Calculate distance increment
            BigDecimal segmentDistance = GpsUtils.calculateDistance(previous, current);
            cumulativeDistance = cumulativeDistance.add(segmentDistance);
            current.setDistanceFromStart(cumulativeDistance);

            // Calculate elevation gain increment
            if (current.getAltitude() != null && previous.getAltitude() != null) {
                BigDecimal elevationChange = GpsUtils.calculateElevationGain(
                    previous.getAltitude(), current.getAltitude());
                cumulativeElevationGain = cumulativeElevationGain.add(elevationChange);
                current.setElevationGain(cumulativeElevationGain);
            }

            // Calculate heading if not provided
            if (current.getHeading() == null) {
                BigDecimal bearing = GpsUtils.calculateBearing(previous, current);
                current.setHeading(bearing);
            }
        }
    }

    /**
     * Calculate comprehensive route statistics
     */
    private RouteStatistics calculateRouteStatistics(List<RoutePoint> points) {
        RouteStatistics stats = new RouteStatistics();

        if (points.isEmpty()) {
            return stats;
        }

        // Basic calculations
        stats.totalDistance = GpsUtils.calculateTotalDistance(points);
        stats.totalElevationGain = GpsUtils.calculateTotalElevationGain(points);
        stats.totalElevationLoss = GpsUtils.calculateTotalElevationLoss(points);

        // Speed calculations
        List<BigDecimal> speeds = points.stream()
            .map(RoutePoint::getSpeed)
            .filter(speed -> speed != null && speed.compareTo(BigDecimal.ZERO) > 0)
            .collect(Collectors.toList());

        if (!speeds.isEmpty()) {
            stats.maxSpeed = speeds.stream().max(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
            stats.avgSpeed = speeds.stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(speeds.size()), 8, BigDecimal.ROUND_HALF_UP);
        }

        // Altitude calculations
        List<BigDecimal> altitudes = points.stream()
            .map(RoutePoint::getAltitude)
            .filter(alt -> alt != null)
            .collect(Collectors.toList());

        if (!altitudes.isEmpty()) {
            stats.minAltitude = altitudes.stream().min(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
            stats.maxAltitude = altitudes.stream().max(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
        }

        // Time calculations
        RoutePoint firstPoint = points.get(0);
        RoutePoint lastPoint = points.get(points.size() - 1);

        if (firstPoint.getTimestamp() != null && lastPoint.getTimestamp() != null) {
            stats.totalDurationSeconds = (int) java.time.Duration.between(
                firstPoint.getTimestamp(), lastPoint.getTimestamp()).getSeconds();
        }

        return stats;
    }

    /**
     * Get route with compressed points for visualization
     */
    public RouteWithPoints getRouteForVisualization(Long routeId, boolean useCompressed) {
        Route route = getById(routeId);
        if (route == null) {
            throw new IllegalArgumentException("Route not found");
        }

        List<RoutePoint> points;
        if (useCompressed && route.getCompressedPoints() != null && route.getCompressedPoints() > 0) {
            points = routePointMapper.findCompressedByRouteId(routeId);
        } else {
            points = routePointMapper.findByRouteId(routeId);
        }

        return new RouteWithPoints(route, points);
    }

    /**
     * Get elevation profile for route
     */
    public List<RoutePointMapper.ElevationPoint> getElevationProfile(Long routeId) {
        Route route = getById(routeId);
        if (route == null) {
            throw new IllegalArgumentException("Route not found");
        }

        // Calculate sample rate based on total points
        int totalPoints = route.getTotalPoints() != null ? route.getTotalPoints() : 0;
        int sampleRate = Math.max(1, totalPoints / ELEVATION_PROFILE_SAMPLES);

        return routePointMapper.getElevationProfile(routeId, sampleRate);
    }

    /**
     * Get routes by user with filtering options
     */
    public List<Route> getUserRoutes(Long userId, RouteFilter filter) {
        // Use the mapper's advanced search method
        return getRouteMapper().searchRoutesAdvanced(
            userId, filter.name, filter.description, filter.tags, filter.surfaceType,
            filter.privacyLevel, filter.isFavorite, filter.isPublic,
            filter.minDistance, filter.maxDistance, filter.minDuration, filter.maxDuration,
            filter.minElevationGain, filter.maxElevationGain,
            filter.startDate, filter.endDate, filter.completed,
            filter.sortBy, filter.limit
        );
    }

    /**
     * Get route recommendations for user
     */
    public List<Route> getRouteRecommendations(Long userId, RecommendationCriteria criteria) {
        return getRouteMapper().getRouteRecommendations(
            userId, criteria.minDistance, criteria.maxDistance, criteria.targetDistance,
            criteria.preferredSurfaceTypes, criteria.maxElevationGain, criteria.minAvgSpeed,
            criteria.excludeTags, criteria.limit
        );
    }

    /**
     * Update route metadata
     */
    @Transactional
    public Route updateRouteMetadata(Long routeId, Long userId, String name, String description,
                                   String tags, String weatherConditions, String surfaceType) {
        Route route = getById(routeId);
        if (route == null || !route.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Route not found or access denied");
        }

        getRouteMapper().updateMetadata(routeId, name, description, tags, weatherConditions, surfaceType);
        return getById(routeId); // Return updated route
    }

    /**
     * Update route privacy settings
     */
    @Transactional
    public Route updateRoutePrivacy(Long routeId, Long userId, Boolean isPublic, String privacyLevel) {
        Route route = getById(routeId);
        if (route == null || !route.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Route not found or access denied");
        }

        getRouteMapper().updatePrivacySettings(routeId, isPublic, privacyLevel);
        return getById(routeId); // Return updated route
    }

    /**
     * Toggle favorite status
     */
    @Transactional
    public Route toggleFavorite(Long routeId, Long userId) {
        Route route = getById(routeId);
        if (route == null || !route.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Route not found or access denied");
        }

        boolean newFavoriteStatus = !Boolean.TRUE.equals(route.getIsFavorite());
        getRouteMapper().updateFavoriteStatus(routeId, newFavoriteStatus);
        return getById(routeId); // Return updated route
    }

    /**
     * Get route statistics for user
     */
    public RouteMapper.RouteStatistics getUserRouteStatistics(Long userId) {
        return getRouteMapper().getRouteStatistics(userId);
    }

    /**
     * Delete route and all associated points
     */
    @Transactional
    public void deleteRoute(Long routeId, Long userId) {
        Route route = getById(routeId);
        if (route == null || !route.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Route not found or access denied");
        }

        // Soft delete route points
        routePointMapper.deleteByRouteId(routeId);

        // Soft delete route
        removeById(routeId);
    }

    /**
     * Helper method to get RouteMapper
     */
    private RouteMapper getRouteMapper() {
        return (RouteMapper) getBaseMapper();
    }

    /**
     * Inner class for route statistics
     */
    private static class RouteStatistics {
        public BigDecimal totalDistance = BigDecimal.ZERO;
        public BigDecimal totalElevationGain = BigDecimal.ZERO;
        public BigDecimal totalElevationLoss = BigDecimal.ZERO;
        public BigDecimal maxSpeed = BigDecimal.ZERO;
        public BigDecimal avgSpeed = BigDecimal.ZERO;
        public BigDecimal minAltitude = BigDecimal.ZERO;
        public BigDecimal maxAltitude = BigDecimal.ZERO;
        public Integer totalDurationSeconds = 0;
    }

    /**
     * Inner class for route with points
     */
    public static class RouteWithPoints {
        private Route route;
        private List<RoutePoint> points;

        public RouteWithPoints(Route route, List<RoutePoint> points) {
            this.route = route;
            this.points = points;
        }

        public Route getRoute() { return route; }
        public void setRoute(Route route) { this.route = route; }
        public List<RoutePoint> getPoints() { return points; }
        public void setPoints(List<RoutePoint> points) { this.points = points; }
    }

    /**
     * Inner class for route filtering
     */
    public static class RouteFilter {
        public String name;
        public String description;
        public String tags;
        public String surfaceType;
        public String privacyLevel;
        public Boolean isFavorite;
        public Boolean isPublic;
        public Double minDistance;
        public Double maxDistance;
        public Integer minDuration;
        public Integer maxDuration;
        public Double minElevationGain;
        public Double maxElevationGain;
        public LocalDateTime startDate;
        public LocalDateTime endDate;
        public Boolean completed;
        public String sortBy;
        public Integer limit;
    }

    /**
     * Inner class for recommendation criteria
     */
    public static class RecommendationCriteria {
        public Double minDistance;
        public Double maxDistance;
        public Double targetDistance;
        public List<String> preferredSurfaceTypes;
        public Double maxElevationGain;
        public Double minAvgSpeed;
        public List<String> excludeTags;
        public Integer limit = 10;
    }
}