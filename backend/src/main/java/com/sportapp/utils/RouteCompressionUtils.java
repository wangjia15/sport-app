package com.sportapp.utils;

import com.sportapp.entity.RoutePoint;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Route compression algorithms for efficient storage and transmission
 * Implements Douglas-Peucker algorithm and other compression techniques
 */
public class RouteCompressionUtils {

    private static final double DEFAULT_EPSILON = 5.0; // Default tolerance in meters
    private static final double MIN_DISTANCE_THRESHOLD = 2.0; // Minimum distance between points in meters
    private static final double MIN_TIME_THRESHOLD = 5.0; // Minimum time between points in seconds
    private static final double MAX_SPEED_THRESHOLD = 50.0; // Maximum reasonable speed in m/s (180 km/h)

    /**
     * Compress route using Douglas-Peucker algorithm
     * @param points List of route points to compress
     * @param epsilon Tolerance value in meters (higher = more compression)
     * @return Compressed list of route points
     */
    public static List<RoutePoint> douglasPeuckerCompress(List<RoutePoint> points, double epsilon) {
        if (points == null || points.size() <= 2) {
            return points != null ? new ArrayList<>(points) : new ArrayList<>();
        }

        // Sort points by order to ensure correct sequence
        List<RoutePoint> sortedPoints = points.stream()
                .sorted(Comparator.comparing(RoutePoint::getPointOrder))
                .collect(Collectors.toList());

        List<RoutePoint> compressed = douglasPeuckerRecursive(sortedPoints, 0, sortedPoints.size() - 1, epsilon);

        // Update compression flags and reorder
        for (int i = 0; i < compressed.size(); i++) {
            compressed.get(i).setIsCompressed(true);
            compressed.get(i).setPointOrder(i);
        }

        return compressed;
    }

    /**
     * Compress route using default epsilon value
     */
    public static List<RoutePoint> douglasPeuckerCompress(List<RoutePoint> points) {
        return douglasPeuckerCompress(points, DEFAULT_EPSILON);
    }

    /**
     * Recursive implementation of Douglas-Peucker algorithm
     */
    private static List<RoutePoint> douglasPeuckerRecursive(List<RoutePoint> points, int startIndex, int endIndex, double epsilon) {
        List<RoutePoint> result = new ArrayList<>();

        if (endIndex <= startIndex + 1) {
            // Base case: only start and end points
            result.add(points.get(startIndex));
            if (endIndex > startIndex) {
                result.add(points.get(endIndex));
            }
            return result;
        }

        // Find the point with maximum distance from line segment
        double maxDistance = 0.0;
        int maxIndex = startIndex;

        RoutePoint startPoint = points.get(startIndex);
        RoutePoint endPoint = points.get(endIndex);

        for (int i = startIndex + 1; i < endIndex; i++) {
            RoutePoint currentPoint = points.get(i);
            double distance = perpendicularDistance(currentPoint, startPoint, endPoint);

            if (distance > maxDistance) {
                maxDistance = distance;
                maxIndex = i;
            }
        }

        if (maxDistance > epsilon) {
            // If max distance is greater than epsilon, recursively simplify
            List<RoutePoint> leftSegment = douglasPeuckerRecursive(points, startIndex, maxIndex, epsilon);
            List<RoutePoint> rightSegment = douglasPeuckerRecursive(points, maxIndex, endIndex, epsilon);

            // Combine segments, avoiding duplicate middle point
            result.addAll(leftSegment);
            result.addAll(rightSegment.subList(1, rightSegment.size()));
        } else {
            // If max distance is within tolerance, keep only start and end points
            result.add(startPoint);
            result.add(endPoint);
        }

        return result;
    }

    /**
     * Calculate perpendicular distance from point to line segment
     */
    private static double perpendicularDistance(RoutePoint point, RoutePoint lineStart, RoutePoint lineEnd) {
        if (!point.hasValidCoordinates() || !lineStart.hasValidCoordinates() || !lineEnd.hasValidCoordinates()) {
            return 0.0;
        }

        double lat1 = lineStart.getLatitude().doubleValue();
        double lon1 = lineStart.getLongitude().doubleValue();
        double lat2 = lineEnd.getLatitude().doubleValue();
        double lon2 = lineEnd.getLongitude().doubleValue();
        double latP = point.getLatitude().doubleValue();
        double lonP = point.getLongitude().doubleValue();

        // Convert to Cartesian coordinates for easier calculation
        // This is an approximation suitable for short distances
        double x1 = lon1 * Math.cos(Math.toRadians(lat1));
        double y1 = lat1;
        double x2 = lon2 * Math.cos(Math.toRadians(lat2));
        double y2 = lat2;
        double xP = lonP * Math.cos(Math.toRadians(latP));
        double yP = latP;

        // Calculate perpendicular distance using point-to-line formula
        double A = y2 - y1;
        double B = x1 - x2;
        double C = x2 * y1 - x1 * y2;

        double distance = Math.abs(A * xP + B * yP + C) / Math.sqrt(A * A + B * B);

        // Convert back to meters (approximate)
        return distance * 111000; // Rough conversion from degrees to meters
    }

    /**
     * Remove points that are too close together in distance
     */
    public static List<RoutePoint> removeClosePoints(List<RoutePoint> points, double minDistanceMeters) {
        if (points == null || points.size() <= 1) {
            return points != null ? new ArrayList<>(points) : new ArrayList<>();
        }

        List<RoutePoint> filtered = new ArrayList<>();
        RoutePoint lastAdded = points.get(0);
        filtered.add(lastAdded);

        for (int i = 1; i < points.size(); i++) {
            RoutePoint current = points.get(i);
            BigDecimal distance = GpsUtils.calculateDistance(lastAdded, current);

            if (distance.doubleValue() >= minDistanceMeters) {
                filtered.add(current);
                lastAdded = current;
            }
        }

        // Always include the last point if it's not already included
        RoutePoint lastPoint = points.get(points.size() - 1);
        if (!filtered.isEmpty() && !filtered.get(filtered.size() - 1).equals(lastPoint)) {
            filtered.add(lastPoint);
        }

        return filtered;
    }

    /**
     * Remove points that are too close together in time
     */
    public static List<RoutePoint> removeCloseTimePoints(List<RoutePoint> points, double minTimeSeconds) {
        if (points == null || points.size() <= 1) {
            return points != null ? new ArrayList<>(points) : new ArrayList<>();
        }

        List<RoutePoint> filtered = new ArrayList<>();
        RoutePoint lastAdded = points.get(0);
        filtered.add(lastAdded);

        for (int i = 1; i < points.size(); i++) {
            RoutePoint current = points.get(i);

            if (lastAdded.getTimestamp() != null && current.getTimestamp() != null) {
                long timeDiff = java.time.Duration.between(lastAdded.getTimestamp(), current.getTimestamp()).getSeconds();

                if (timeDiff >= minTimeSeconds) {
                    filtered.add(current);
                    lastAdded = current;
                }
            } else {
                // If timestamps are missing, include the point
                filtered.add(current);
                lastAdded = current;
            }
        }

        // Always include the last point if it's not already included
        RoutePoint lastPoint = points.get(points.size() - 1);
        if (!filtered.isEmpty() && !filtered.get(filtered.size() - 1).equals(lastPoint)) {
            filtered.add(lastPoint);
        }

        return filtered;
    }

    /**
     * Remove points with unrealistic speeds (likely GPS errors)
     */
    public static List<RoutePoint> removeSpeedOutliers(List<RoutePoint> points, double maxSpeedMps) {
        if (points == null || points.size() <= 1) {
            return points != null ? new ArrayList<>(points) : new ArrayList<>();
        }

        List<RoutePoint> filtered = new ArrayList<>();
        filtered.add(points.get(0)); // Always keep first point

        for (int i = 1; i < points.size(); i++) {
            RoutePoint current = points.get(i);
            RoutePoint previous = filtered.get(filtered.size() - 1);

            BigDecimal speed = GpsUtils.calculateSpeed(previous, current);

            if (speed.doubleValue() <= maxSpeedMps) {
                filtered.add(current);
            }
            // Skip points with unrealistic speeds
        }

        return filtered;
    }

    /**
     * Remove points with poor GPS accuracy
     */
    public static List<RoutePoint> removeInaccuratePoints(List<RoutePoint> points, double maxAccuracyMeters) {
        if (points == null) {
            return new ArrayList<>();
        }

        return points.stream()
                .filter(point -> point.hasGoodAccuracy(maxAccuracyMeters))
                .collect(Collectors.toList());
    }

    /**
     * Comprehensive route compression combining multiple techniques
     */
    public static List<RoutePoint> compressRoute(List<RoutePoint> points, CompressionSettings settings) {
        if (points == null || points.isEmpty()) {
            return new ArrayList<>();
        }

        List<RoutePoint> compressed = new ArrayList<>(points);

        // Step 1: Remove points with poor GPS accuracy
        if (settings.maxAccuracyMeters > 0) {
            compressed = removeInaccuratePoints(compressed, settings.maxAccuracyMeters);
        }

        // Step 2: Remove speed outliers
        if (settings.maxSpeedMps > 0) {
            compressed = removeSpeedOutliers(compressed, settings.maxSpeedMps);
        }

        // Step 3: Remove points too close in time
        if (settings.minTimeSeconds > 0) {
            compressed = removeCloseTimePoints(compressed, settings.minTimeSeconds);
        }

        // Step 4: Remove points too close in distance
        if (settings.minDistanceMeters > 0) {
            compressed = removeClosePoints(compressed, settings.minDistanceMeters);
        }

        // Step 5: Apply Douglas-Peucker algorithm
        if (settings.douglasPeuckerEpsilon > 0) {
            compressed = douglasPeuckerCompress(compressed, settings.douglasPeuckerEpsilon);
        }

        return compressed;
    }

    /**
     * Compress route using default settings
     */
    public static List<RoutePoint> compressRoute(List<RoutePoint> points) {
        CompressionSettings defaultSettings = new CompressionSettings();
        return compressRoute(points, defaultSettings);
    }

    /**
     * Calculate compression ratio
     */
    public static BigDecimal calculateCompressionRatio(int originalCount, int compressedCount) {
        if (originalCount <= 0) {
            return BigDecimal.ZERO;
        }

        double ratio = (double) compressedCount / originalCount;
        return BigDecimal.valueOf(ratio).setScale(4, BigDecimal.ROUND_HALF_UP);
    }

    /**
     * Preserve important waypoints during compression
     */
    public static List<RoutePoint> compressWithWaypoints(List<RoutePoint> points, CompressionSettings settings) {
        if (points == null || points.isEmpty()) {
            return new ArrayList<>();
        }

        // Separate waypoints from regular points
        List<RoutePoint> waypoints = points.stream()
                .filter(p -> Boolean.TRUE.equals(p.getIsWaypoint()))
                .collect(Collectors.toList());

        List<RoutePoint> regularPoints = points.stream()
                .filter(p -> !Boolean.TRUE.equals(p.getIsWaypoint()))
                .collect(Collectors.toList());

        // Compress regular points
        List<RoutePoint> compressedRegular = compressRoute(regularPoints, settings);

        // Combine compressed points with waypoints
        List<RoutePoint> result = new ArrayList<>();
        result.addAll(compressedRegular);
        result.addAll(waypoints);

        // Sort by timestamp or point order
        return result.stream()
                .sorted(Comparator.comparing(p -> p.getTimestamp() != null ? p.getTimestamp() : java.time.LocalDateTime.MIN))
                .collect(Collectors.toList());
    }

    /**
     * Settings class for route compression
     */
    public static class CompressionSettings {
        public double douglasPeuckerEpsilon = DEFAULT_EPSILON;
        public double minDistanceMeters = MIN_DISTANCE_THRESHOLD;
        public double minTimeSeconds = MIN_TIME_THRESHOLD;
        public double maxSpeedMps = MAX_SPEED_THRESHOLD;
        public double maxAccuracyMeters = 20.0; // GPS accuracy threshold in meters

        public CompressionSettings() {
            // Default values already set
        }

        public CompressionSettings(double epsilon, double minDistance, double minTime, double maxSpeed, double maxAccuracy) {
            this.douglasPeuckerEpsilon = epsilon;
            this.minDistanceMeters = minDistance;
            this.minTimeSeconds = minTime;
            this.maxSpeedMps = maxSpeed;
            this.maxAccuracyMeters = maxAccuracy;
        }

        // Preset configurations for different use cases
        public static CompressionSettings forRunning() {
            return new CompressionSettings(3.0, 2.0, 3.0, 15.0, 10.0); // 15 m/s = ~54 km/h
        }

        public static CompressionSettings forCycling() {
            return new CompressionSettings(5.0, 5.0, 5.0, 30.0, 15.0); // 30 m/s = ~108 km/h
        }

        public static CompressionSettings forHiking() {
            return new CompressionSettings(2.0, 1.0, 10.0, 5.0, 10.0); // 5 m/s = ~18 km/h
        }

        public static CompressionSettings forDriving() {
            return new CompressionSettings(10.0, 10.0, 5.0, 50.0, 20.0); // 50 m/s = ~180 km/h
        }

        public static CompressionSettings minimal() {
            return new CompressionSettings(1.0, 0.5, 1.0, 100.0, 5.0); // Minimal compression
        }

        public static CompressionSettings aggressive() {
            return new CompressionSettings(20.0, 20.0, 30.0, 50.0, 50.0); // Aggressive compression
        }
    }
}