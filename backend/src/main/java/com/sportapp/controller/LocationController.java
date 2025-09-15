package com.sportapp.controller;

import com.sportapp.entity.LocationData;
import com.sportapp.entity.Route;
import com.sportapp.entity.RoutePoint;
import com.sportapp.service.LocationService;
import com.sportapp.service.RouteService;
import com.sportapp.mapper.RoutePointMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

/**
 * REST Controller for GPS tracking and route management
 */
@RestController
@RequestMapping("/api/location")
@Tag(name = "Location & GPS", description = "GPS tracking and route management endpoints")
public class LocationController {

    @Autowired
    private LocationService locationService;

    @Autowired
    private RouteService routeService;

    // ========== GPS Tracking Endpoints ==========

    @PostMapping("/start-tracking")
    @Operation(summary = "Start GPS tracking for exercise session",
               description = "Begin GPS location tracking for an active exercise session")
    public ResponseEntity<ApiResponse<LocationData>> startTracking(
            @RequestBody StartTrackingRequest request) {
        try {
            LocationData locationData = locationService.startTracking(
                request.userId,
                request.exerciseSessionId,
                request.latitude,
                request.longitude,
                request.altitude,
                request.accuracy
            );

            return ResponseEntity.ok(ApiResponse.success(locationData, "GPS tracking started"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to start tracking: " + e.getMessage()));
        }
    }

    @PostMapping("/record-location")
    @Operation(summary = "Record GPS location point",
               description = "Record a GPS location point during active tracking")
    public ResponseEntity<ApiResponse<LocationData>> recordLocation(
            @RequestBody RecordLocationRequest request) {
        try {
            LocationData locationData = locationService.recordLocation(
                request.userId,
                request.exerciseSessionId,
                request.latitude,
                request.longitude,
                request.altitude,
                request.accuracy,
                request.speed,
                request.heading,
                request.heartRate
            );

            return ResponseEntity.ok(ApiResponse.success(locationData, "Location recorded"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to record location: " + e.getMessage()));
        }
    }

    @PostMapping("/stop-tracking")
    @Operation(summary = "Stop GPS tracking",
               description = "Stop GPS tracking for an exercise session")
    public ResponseEntity<ApiResponse<String>> stopTracking(
            @RequestBody StopTrackingRequest request) {
        try {
            locationService.stopTracking(request.userId, request.exerciseSessionId);
            return ResponseEntity.ok(ApiResponse.success("OK", "GPS tracking stopped"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to stop tracking: " + e.getMessage()));
        }
    }

    @GetMapping("/current/{exerciseSessionId}")
    @Operation(summary = "Get current location",
               description = "Get the most recent location for an exercise session")
    public ResponseEntity<ApiResponse<LocationData>> getCurrentLocation(
            @PathVariable Long exerciseSessionId) {
        try {
            LocationData currentLocation = locationService.getCurrentLocation(exerciseSessionId);
            return ResponseEntity.ok(ApiResponse.success(currentLocation, "Current location retrieved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get current location: " + e.getMessage()));
        }
    }

    @GetMapping("/recent/{exerciseSessionId}")
    @Operation(summary = "Get recent locations",
               description = "Get recent location points for real-time tracking display")
    public ResponseEntity<ApiResponse<List<LocationData>>> getRecentLocations(
            @PathVariable Long exerciseSessionId,
            @RequestParam(defaultValue = "5") int minutes) {
        try {
            List<LocationData> recentLocations = locationService.getRecentLocations(exerciseSessionId, minutes);
            return ResponseEntity.ok(ApiResponse.success(recentLocations, "Recent locations retrieved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get recent locations: " + e.getMessage()));
        }
    }

    @GetMapping("/history/{exerciseSessionId}")
    @Operation(summary = "Get location history",
               description = "Get complete location history for an exercise session")
    public ResponseEntity<ApiResponse<List<LocationData>>> getLocationHistory(
            @PathVariable Long exerciseSessionId,
            @RequestParam(required = false) Integer offset,
            @RequestParam(required = false) Integer limit) {
        try {
            List<LocationData> history;
            if (offset != null && limit != null) {
                history = locationService.getLocationHistory(exerciseSessionId, offset, limit);
            } else {
                history = locationService.getLocationHistory(exerciseSessionId);
            }

            return ResponseEntity.ok(ApiResponse.success(history, "Location history retrieved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get location history: " + e.getMessage()));
        }
    }

    @GetMapping("/statistics/{exerciseSessionId}")
    @Operation(summary = "Get location statistics",
               description = "Get statistical analysis of location data for a session")
    public ResponseEntity<ApiResponse<LocationService.LocationStatistics>> getLocationStatistics(
            @PathVariable Long exerciseSessionId) {
        try {
            LocationService.LocationStatistics stats = locationService.getLocationStatistics(exerciseSessionId);
            return ResponseEntity.ok(ApiResponse.success(stats, "Location statistics retrieved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get location statistics: " + e.getMessage()));
        }
    }

    // ========== Route Management Endpoints ==========

    @PostMapping("/routes/start")
    @Operation(summary = "Start route recording",
               description = "Start recording a route for an exercise session")
    public ResponseEntity<ApiResponse<Route>> startRouteRecording(
            @RequestBody StartRouteRequest request) {
        try {
            Route route = routeService.startRouteRecording(
                request.userId,
                request.exerciseSessionId,
                request.routeName,
                request.startLatitude,
                request.startLongitude
            );

            return ResponseEntity.ok(ApiResponse.success(route, "Route recording started"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to start route recording: " + e.getMessage()));
        }
    }

    @PostMapping("/routes/{routeId}/complete")
    @Operation(summary = "Complete route recording",
               description = "Complete route recording and calculate final statistics")
    public ResponseEntity<ApiResponse<Route>> completeRouteRecording(
            @PathVariable Long routeId,
            @RequestBody CompleteRouteRequest request) {
        try {
            Route completedRoute = routeService.completeRouteRecording(
                routeId,
                request.endLatitude,
                request.endLongitude
            );

            return ResponseEntity.ok(ApiResponse.success(completedRoute, "Route recording completed"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to complete route recording: " + e.getMessage()));
        }
    }

    @PostMapping("/routes/{routeId}/add-locations")
    @Operation(summary = "Add location data to route",
               description = "Add GPS location points to an active route")
    public ResponseEntity<ApiResponse<String>> addLocationDataToRoute(
            @PathVariable Long routeId,
            @RequestBody List<LocationData> locationData) {
        try {
            routeService.addLocationDataToRoute(routeId, locationData);
            return ResponseEntity.ok(ApiResponse.success("OK", "Location data added to route"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to add location data: " + e.getMessage()));
        }
    }

    @GetMapping("/routes/{routeId}")
    @Operation(summary = "Get route details",
               description = "Get route information with optional point data")
    public ResponseEntity<ApiResponse<RouteService.RouteWithPoints>> getRoute(
            @PathVariable Long routeId,
            @RequestParam(defaultValue = "false") boolean includePoints,
            @RequestParam(defaultValue = "true") boolean useCompressed) {
        try {
            if (includePoints) {
                RouteService.RouteWithPoints routeWithPoints = routeService.getRouteForVisualization(routeId, useCompressed);
                return ResponseEntity.ok(ApiResponse.success(routeWithPoints, "Route with points retrieved"));
            } else {
                Route route = routeService.getById(routeId);
                RouteService.RouteWithPoints routeWithPoints = new RouteService.RouteWithPoints(route, null);
                return ResponseEntity.ok(ApiResponse.success(routeWithPoints, "Route details retrieved"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get route: " + e.getMessage()));
        }
    }

    @GetMapping("/routes/{routeId}/elevation-profile")
    @Operation(summary = "Get route elevation profile",
               description = "Get elevation profile data for route visualization")
    public ResponseEntity<ApiResponse<List<RoutePointMapper.ElevationPoint>>> getElevationProfile(
            @PathVariable Long routeId) {
        try {
            List<RoutePointMapper.ElevationPoint> elevationProfile = routeService.getElevationProfile(routeId);
            return ResponseEntity.ok(ApiResponse.success(elevationProfile, "Elevation profile retrieved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get elevation profile: " + e.getMessage()));
        }
    }

    @GetMapping("/routes/user/{userId}")
    @Operation(summary = "Get user routes",
               description = "Get routes for a user with optional filtering")
    public ResponseEntity<ApiResponse<List<Route>>> getUserRoutes(
            @PathVariable Long userId,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String tags,
            @RequestParam(required = false) String surfaceType,
            @RequestParam(required = false) Boolean isFavorite,
            @RequestParam(required = false) Boolean isPublic,
            @RequestParam(required = false) Double minDistance,
            @RequestParam(required = false) Double maxDistance,
            @RequestParam(required = false) Integer minDuration,
            @RequestParam(required = false) Integer maxDuration,
            @RequestParam(required = false) String sortBy,
            @RequestParam(defaultValue = "50") Integer limit) {
        try {
            RouteService.RouteFilter filter = new RouteService.RouteFilter();
            filter.name = name;
            filter.tags = tags;
            filter.surfaceType = surfaceType;
            filter.isFavorite = isFavorite;
            filter.isPublic = isPublic;
            filter.minDistance = minDistance;
            filter.maxDistance = maxDistance;
            filter.minDuration = minDuration;
            filter.maxDuration = maxDuration;
            filter.sortBy = sortBy;
            filter.limit = limit;

            List<Route> routes = routeService.getUserRoutes(userId, filter);
            return ResponseEntity.ok(ApiResponse.success(routes, "User routes retrieved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get user routes: " + e.getMessage()));
        }
    }

    @PutMapping("/routes/{routeId}/metadata")
    @Operation(summary = "Update route metadata",
               description = "Update route name, description, tags, and other metadata")
    public ResponseEntity<ApiResponse<Route>> updateRouteMetadata(
            @PathVariable Long routeId,
            @RequestBody UpdateRouteMetadataRequest request) {
        try {
            Route updatedRoute = routeService.updateRouteMetadata(
                routeId, request.userId, request.name, request.description,
                request.tags, request.weatherConditions, request.surfaceType
            );

            return ResponseEntity.ok(ApiResponse.success(updatedRoute, "Route metadata updated"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to update route metadata: " + e.getMessage()));
        }
    }

    @PutMapping("/routes/{routeId}/privacy")
    @Operation(summary = "Update route privacy",
               description = "Update route privacy settings")
    public ResponseEntity<ApiResponse<Route>> updateRoutePrivacy(
            @PathVariable Long routeId,
            @RequestBody UpdateRoutePrivacyRequest request) {
        try {
            Route updatedRoute = routeService.updateRoutePrivacy(
                routeId, request.userId, request.isPublic, request.privacyLevel
            );

            return ResponseEntity.ok(ApiResponse.success(updatedRoute, "Route privacy updated"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to update route privacy: " + e.getMessage()));
        }
    }

    @PutMapping("/routes/{routeId}/favorite")
    @Operation(summary = "Toggle route favorite",
               description = "Toggle favorite status of a route")
    public ResponseEntity<ApiResponse<Route>> toggleRouteFavorite(
            @PathVariable Long routeId,
            @RequestParam Long userId) {
        try {
            Route updatedRoute = routeService.toggleFavorite(routeId, userId);
            return ResponseEntity.ok(ApiResponse.success(updatedRoute, "Route favorite status updated"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to toggle favorite: " + e.getMessage()));
        }
    }

    @DeleteMapping("/routes/{routeId}")
    @Operation(summary = "Delete route",
               description = "Delete a route and all associated data")
    public ResponseEntity<ApiResponse<String>> deleteRoute(
            @PathVariable Long routeId,
            @RequestParam Long userId) {
        try {
            routeService.deleteRoute(routeId, userId);
            return ResponseEntity.ok(ApiResponse.success("OK", "Route deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to delete route: " + e.getMessage()));
        }
    }

    // ========== Utility Endpoints ==========

    @GetMapping("/user/{userId}/active-tracking")
    @Operation(summary = "Check active tracking",
               description = "Check if user has any active GPS tracking sessions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkActiveTracking(
            @PathVariable Long userId) {
        try {
            boolean hasActiveTracking = locationService.hasActiveTracking(userId);
            Map<String, Object> result = new HashMap<>();
            result.put("hasActiveTracking", hasActiveTracking);

            return ResponseEntity.ok(ApiResponse.success(result, "Active tracking status retrieved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to check active tracking: " + e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}/statistics")
    @Operation(summary = "Get user route statistics",
               description = "Get comprehensive route statistics for a user")
    public ResponseEntity<ApiResponse<Object>> getUserStatistics(
            @PathVariable Long userId) {
        try {
            Object stats = routeService.getUserRouteStatistics(userId);
            return ResponseEntity.ok(ApiResponse.success(stats, "User route statistics retrieved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get user statistics: " + e.getMessage()));
        }
    }

    // ========== Request/Response Classes ==========

    public static class StartTrackingRequest {
        public Long userId;
        public Long exerciseSessionId;
        public BigDecimal latitude;
        public BigDecimal longitude;
        public BigDecimal altitude;
        public BigDecimal accuracy;
    }

    public static class RecordLocationRequest {
        public Long userId;
        public Long exerciseSessionId;
        public BigDecimal latitude;
        public BigDecimal longitude;
        public BigDecimal altitude;
        public BigDecimal accuracy;
        public BigDecimal speed;
        public BigDecimal heading;
        public Integer heartRate;
    }

    public static class StopTrackingRequest {
        public Long userId;
        public Long exerciseSessionId;
    }

    public static class StartRouteRequest {
        public Long userId;
        public Long exerciseSessionId;
        public String routeName;
        public BigDecimal startLatitude;
        public BigDecimal startLongitude;
    }

    public static class CompleteRouteRequest {
        public BigDecimal endLatitude;
        public BigDecimal endLongitude;
    }

    public static class UpdateRouteMetadataRequest {
        public Long userId;
        public String name;
        public String description;
        public String tags;
        public String weatherConditions;
        public String surfaceType;
    }

    public static class UpdateRoutePrivacyRequest {
        public Long userId;
        public Boolean isPublic;
        public String privacyLevel;
    }

    // Generic API Response wrapper
    public static class ApiResponse<T> {
        private boolean success;
        private String message;
        private T data;
        private LocalDateTime timestamp;

        public ApiResponse(boolean success, String message, T data) {
            this.success = success;
            this.message = message;
            this.data = data;
            this.timestamp = LocalDateTime.now();
        }

        public static <T> ApiResponse<T> success(T data, String message) {
            return new ApiResponse<>(true, message, data);
        }

        public static <T> ApiResponse<T> error(String message) {
            return new ApiResponse<>(false, message, null);
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public T getData() { return data; }
        public void setData(T data) { this.data = data; }
        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    }
}