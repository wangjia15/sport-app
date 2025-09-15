package com.sportapp.utils;

import com.sportapp.entity.RoutePoint;
import com.sportapp.entity.LocationData;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * GPS utility functions for distance, elevation, and spatial calculations
 */
public class GpsUtils {

    private static final double EARTH_RADIUS_METERS = 6371000.0; // Earth's radius in meters
    private static final double DEGREES_TO_RADIANS = Math.PI / 180.0;
    private static final int PRECISION_SCALE = 8; // Decimal places for calculations

    /**
     * Calculate the haversine distance between two GPS coordinates
     * @param lat1 Latitude of first point in decimal degrees
     * @param lon1 Longitude of first point in decimal degrees
     * @param lat2 Latitude of second point in decimal degrees
     * @param lon2 Longitude of second point in decimal degrees
     * @return Distance in meters
     */
    public static double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        if (lat1 == lat2 && lon1 == lon2) {
            return 0.0;
        }

        // Convert degrees to radians
        double lat1Rad = lat1 * DEGREES_TO_RADIANS;
        double lon1Rad = lon1 * DEGREES_TO_RADIANS;
        double lat2Rad = lat2 * DEGREES_TO_RADIANS;
        double lon2Rad = lon2 * DEGREES_TO_RADIANS;

        // Haversine formula
        double dLat = lat2Rad - lat1Rad;
        double dLon = lon2Rad - lon1Rad;

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(lat1Rad) * Math.cos(lat2Rad) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS_METERS * c;
    }

    /**
     * Calculate distance between two LocationData points
     */
    public static BigDecimal calculateDistance(LocationData point1, LocationData point2) {
        if (point1 == null || point2 == null ||
            !point1.hasValidCoordinates() || !point2.hasValidCoordinates()) {
            return BigDecimal.ZERO;
        }

        double distance = calculateDistance(
            point1.getLatitude().doubleValue(),
            point1.getLongitude().doubleValue(),
            point2.getLatitude().doubleValue(),
            point2.getLongitude().doubleValue()
        );

        return BigDecimal.valueOf(distance).setScale(PRECISION_SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Calculate distance between two RoutePoint points
     */
    public static BigDecimal calculateDistance(RoutePoint point1, RoutePoint point2) {
        if (point1 == null || point2 == null ||
            !point1.hasValidCoordinates() || !point2.hasValidCoordinates()) {
            return BigDecimal.ZERO;
        }

        double distance = calculateDistance(
            point1.getLatitude().doubleValue(),
            point1.getLongitude().doubleValue(),
            point2.getLatitude().doubleValue(),
            point2.getLongitude().doubleValue()
        );

        return BigDecimal.valueOf(distance).setScale(PRECISION_SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Calculate total distance for a list of route points
     */
    public static BigDecimal calculateTotalDistance(List<RoutePoint> points) {
        if (points == null || points.size() < 2) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalDistance = BigDecimal.ZERO;
        for (int i = 1; i < points.size(); i++) {
            BigDecimal segmentDistance = calculateDistance(points.get(i - 1), points.get(i));
            totalDistance = totalDistance.add(segmentDistance);
        }

        return totalDistance.setScale(PRECISION_SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Calculate elevation gain between two points
     */
    public static BigDecimal calculateElevationGain(BigDecimal altitude1, BigDecimal altitude2) {
        if (altitude1 == null || altitude2 == null) {
            return BigDecimal.ZERO;
        }

        BigDecimal gain = altitude2.subtract(altitude1);
        return gain.compareTo(BigDecimal.ZERO) > 0 ? gain : BigDecimal.ZERO;
    }

    /**
     * Calculate elevation loss between two points
     */
    public static BigDecimal calculateElevationLoss(BigDecimal altitude1, BigDecimal altitude2) {
        if (altitude1 == null || altitude2 == null) {
            return BigDecimal.ZERO;
        }

        BigDecimal loss = altitude1.subtract(altitude2);
        return loss.compareTo(BigDecimal.ZERO) > 0 ? loss : BigDecimal.ZERO;
    }

    /**
     * Calculate total elevation gain for a list of route points
     */
    public static BigDecimal calculateTotalElevationGain(List<RoutePoint> points) {
        if (points == null || points.size() < 2) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalGain = BigDecimal.ZERO;
        for (int i = 1; i < points.size(); i++) {
            RoutePoint previous = points.get(i - 1);
            RoutePoint current = points.get(i);

            if (previous.getAltitude() != null && current.getAltitude() != null) {
                BigDecimal gain = calculateElevationGain(previous.getAltitude(), current.getAltitude());
                totalGain = totalGain.add(gain);
            }
        }

        return totalGain.setScale(PRECISION_SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Calculate total elevation loss for a list of route points
     */
    public static BigDecimal calculateTotalElevationLoss(List<RoutePoint> points) {
        if (points == null || points.size() < 2) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalLoss = BigDecimal.ZERO;
        for (int i = 1; i < points.size(); i++) {
            RoutePoint previous = points.get(i - 1);
            RoutePoint current = points.get(i);

            if (previous.getAltitude() != null && current.getAltitude() != null) {
                BigDecimal loss = calculateElevationLoss(previous.getAltitude(), current.getAltitude());
                totalLoss = totalLoss.add(loss);
            }
        }

        return totalLoss.setScale(PRECISION_SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Calculate bearing (direction) from point1 to point2 in degrees (0-360)
     */
    public static double calculateBearing(double lat1, double lon1, double lat2, double lon2) {
        double lat1Rad = lat1 * DEGREES_TO_RADIANS;
        double lat2Rad = lat2 * DEGREES_TO_RADIANS;
        double dLon = (lon2 - lon1) * DEGREES_TO_RADIANS;

        double y = Math.sin(dLon) * Math.cos(lat2Rad);
        double x = Math.cos(lat1Rad) * Math.sin(lat2Rad) -
                   Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);

        double bearing = Math.atan2(y, x) / DEGREES_TO_RADIANS;

        // Normalize to 0-360 degrees
        return (bearing + 360) % 360;
    }

    /**
     * Calculate bearing between two route points
     */
    public static BigDecimal calculateBearing(RoutePoint point1, RoutePoint point2) {
        if (point1 == null || point2 == null ||
            !point1.hasValidCoordinates() || !point2.hasValidCoordinates()) {
            return null;
        }

        double bearing = calculateBearing(
            point1.getLatitude().doubleValue(),
            point1.getLongitude().doubleValue(),
            point2.getLatitude().doubleValue(),
            point2.getLongitude().doubleValue()
        );

        return BigDecimal.valueOf(bearing).setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Calculate speed between two points with timestamps
     */
    public static BigDecimal calculateSpeed(RoutePoint point1, RoutePoint point2) {
        if (point1 == null || point2 == null ||
            point1.getTimestamp() == null || point2.getTimestamp() == null ||
            !point1.hasValidCoordinates() || !point2.hasValidCoordinates()) {
            return BigDecimal.ZERO;
        }

        BigDecimal distance = calculateDistance(point1, point2);
        long timeDiffSeconds = java.time.Duration.between(point1.getTimestamp(), point2.getTimestamp()).getSeconds();

        if (timeDiffSeconds <= 0) {
            return BigDecimal.ZERO;
        }

        // Speed = distance / time (meters per second)
        return distance.divide(BigDecimal.valueOf(timeDiffSeconds), PRECISION_SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Check if coordinates are within a valid GPS range
     */
    public static boolean isValidCoordinate(double latitude, double longitude) {
        return latitude >= -90.0 && latitude <= 90.0 &&
               longitude >= -180.0 && longitude <= 180.0;
    }

    /**
     * Check if two GPS points are close enough to be considered the same location
     * @param threshold distance threshold in meters
     */
    public static boolean arePointsNear(RoutePoint point1, RoutePoint point2, double threshold) {
        if (point1 == null || point2 == null) {
            return false;
        }

        BigDecimal distance = calculateDistance(point1, point2);
        return distance.doubleValue() <= threshold;
    }

    /**
     * Calculate the center point (centroid) of a list of coordinates
     */
    public static double[] calculateCentroid(List<RoutePoint> points) {
        if (points == null || points.isEmpty()) {
            return new double[]{0.0, 0.0};
        }

        double sumLat = 0.0;
        double sumLon = 0.0;
        int validPoints = 0;

        for (RoutePoint point : points) {
            if (point.hasValidCoordinates()) {
                sumLat += point.getLatitude().doubleValue();
                sumLon += point.getLongitude().doubleValue();
                validPoints++;
            }
        }

        if (validPoints == 0) {
            return new double[]{0.0, 0.0};
        }

        return new double[]{sumLat / validPoints, sumLon / validPoints};
    }

    /**
     * Calculate bounding box for a list of route points
     * Returns array: [minLat, minLon, maxLat, maxLon]
     */
    public static double[] calculateBoundingBox(List<RoutePoint> points) {
        if (points == null || points.isEmpty()) {
            return new double[]{0.0, 0.0, 0.0, 0.0};
        }

        double minLat = Double.MAX_VALUE;
        double minLon = Double.MAX_VALUE;
        double maxLat = Double.MIN_VALUE;
        double maxLon = Double.MIN_VALUE;

        for (RoutePoint point : points) {
            if (point.hasValidCoordinates()) {
                double lat = point.getLatitude().doubleValue();
                double lon = point.getLongitude().doubleValue();

                minLat = Math.min(minLat, lat);
                minLon = Math.min(minLon, lon);
                maxLat = Math.max(maxLat, lat);
                maxLon = Math.max(maxLon, lon);
            }
        }

        // If no valid points found
        if (minLat == Double.MAX_VALUE) {
            return new double[]{0.0, 0.0, 0.0, 0.0};
        }

        return new double[]{minLat, minLon, maxLat, maxLon};
    }

    /**
     * Filter GPS points by accuracy threshold
     */
    public static boolean hasGoodAccuracy(LocationData location, double thresholdMeters) {
        return location != null && location.getAccuracy() != null &&
               location.getAccuracy().doubleValue() <= thresholdMeters;
    }

    /**
     * Convert meters per second to kilometers per hour
     */
    public static BigDecimal metersPerSecondToKmPerHour(BigDecimal mps) {
        if (mps == null) {
            return BigDecimal.ZERO;
        }
        return mps.multiply(BigDecimal.valueOf(3.6)).setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Convert kilometers per hour to meters per second
     */
    public static BigDecimal kmPerHourToMetersPerSecond(BigDecimal kmh) {
        if (kmh == null) {
            return BigDecimal.ZERO;
        }
        return kmh.divide(BigDecimal.valueOf(3.6), PRECISION_SCALE, RoundingMode.HALF_UP);
    }
}