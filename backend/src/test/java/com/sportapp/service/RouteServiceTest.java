package com.sportapp.service;

import com.sportapp.entity.Route;
import com.sportapp.entity.RoutePoint;
import com.sportapp.entity.LocationData;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.mapper.RouteMapper;
import com.sportapp.mapper.RoutePointMapper;
import com.sportapp.mapper.ExerciseSessionMapper;
import com.sportapp.utils.RouteCompressionUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.ArrayList;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for RouteService
 */
@ExtendWith(MockitoExtension.class)
class RouteServiceTest {

    @Mock
    private RouteMapper routeMapper;

    @Mock
    private RoutePointMapper routePointMapper;

    @Mock
    private ExerciseSessionMapper exerciseSessionMapper;

    @Mock
    private LocationService locationService;

    @InjectMocks
    private RouteService routeService;

    private ExerciseSession mockSession;
    private Route mockRoute;
    private RoutePoint mockRoutePoint;
    private LocationData mockLocationData;
    private Long userId;
    private Long exerciseSessionId;
    private Long routeId;

    @BeforeEach
    void setUp() {
        userId = 1L;
        exerciseSessionId = 1L;
        routeId = 1L;

        // Create mock exercise session
        mockSession = new ExerciseSession();
        mockSession.setId(exerciseSessionId);
        mockSession.setUserId(userId);
        mockSession.setStatus("in_progress");
        mockSession.setName("Test Session");

        // Create mock route
        mockRoute = new Route();
        mockRoute.setId(routeId);
        mockRoute.setUserId(userId);
        mockRoute.setExerciseSessionId(exerciseSessionId);
        mockRoute.setName("Test Route");
        mockRoute.setStartTime(LocalDateTime.now().minusHours(1));
        mockRoute.setStartLatitude(new BigDecimal("37.7749"));
        mockRoute.setStartLongitude(new BigDecimal("-122.4194"));
        mockRoute.setTotalPoints(0);

        // Create mock route point
        mockRoutePoint = new RoutePoint();
        mockRoutePoint.setId(1L);
        mockRoutePoint.setRouteId(routeId);
        mockRoutePoint.setPointOrder(0);
        mockRoutePoint.setLatitude(new BigDecimal("37.7749"));
        mockRoutePoint.setLongitude(new BigDecimal("-122.4194"));
        mockRoutePoint.setAltitude(new BigDecimal("100.0"));
        mockRoutePoint.setTimestamp(LocalDateTime.now());

        // Create mock location data
        mockLocationData = new LocationData();
        mockLocationData.setId(1L);
        mockLocationData.setUserId(userId);
        mockLocationData.setExerciseSessionId(exerciseSessionId);
        mockLocationData.setLatitude(new BigDecimal("37.7749"));
        mockLocationData.setLongitude(new BigDecimal("-122.4194"));
        mockLocationData.setAltitude(new BigDecimal("100.0"));
        mockLocationData.setAccuracy(new BigDecimal("5.0"));
        mockLocationData.setTimestamp(LocalDateTime.now());
    }

    @Test
    void testStartRouteRecording_Success() {
        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);
        when(routeMapper.findByExerciseSessionId(exerciseSessionId)).thenReturn(Arrays.asList());
        when(routeMapper.insert(any(Route.class))).thenReturn(1);

        // Act
        Route result = routeService.startRouteRecording(
            userId, exerciseSessionId, "Test Route",
            new BigDecimal("37.7749"), new BigDecimal("-122.4194")
        );

        // Assert
        assertNotNull(result);
        assertEquals(userId, result.getUserId());
        assertEquals(exerciseSessionId, result.getExerciseSessionId());
        assertEquals("Test Route", result.getName());
        assertEquals(new BigDecimal("37.7749"), result.getStartLatitude());
        assertEquals(new BigDecimal("-122.4194"), result.getStartLongitude());
        assertNotNull(result.getStartTime());

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(routeMapper).findByExerciseSessionId(exerciseSessionId);
        verify(routeMapper).insert(any(Route.class));
    }

    @Test
    void testStartRouteRecording_InvalidExerciseSession() {
        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(null);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.startRouteRecording(
                userId, exerciseSessionId, "Test Route",
                new BigDecimal("37.7749"), new BigDecimal("-122.4194")
            );
        });

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(routeMapper, never()).insert(any(Route.class));
    }

    @Test
    void testStartRouteRecording_WrongUser() {
        // Arrange
        mockSession.setUserId(999L); // Different user
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.startRouteRecording(
                userId, exerciseSessionId, "Test Route",
                new BigDecimal("37.7749"), new BigDecimal("-122.4194")
            );
        });

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(routeMapper, never()).insert(any(Route.class));
    }

    @Test
    void testStartRouteRecording_RouteAlreadyExists() {
        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);
        when(routeMapper.findByExerciseSessionId(exerciseSessionId)).thenReturn(Arrays.asList(mockRoute));

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.startRouteRecording(
                userId, exerciseSessionId, "Test Route",
                new BigDecimal("37.7749"), new BigDecimal("-122.4194")
            );
        });

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(routeMapper).findByExerciseSessionId(exerciseSessionId);
        verify(routeMapper, never()).insert(any(Route.class));
    }

    @Test
    void testAddLocationDataToRoute_Success() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routePointMapper.countByRouteId(routeId)).thenReturn(0);
        when(routePointMapper.insertBatch(anyList())).thenReturn(1);
        when(routeMapper.updateById(any(Route.class))).thenReturn(1);

        List<LocationData> locationDataList = Arrays.asList(mockLocationData);

        // Act
        routeService.addLocationDataToRoute(routeId, locationDataList);

        // Assert
        verify(routeMapper).selectById(routeId);
        verify(routePointMapper).countByRouteId(routeId);
        verify(routePointMapper).insertBatch(anyList());
        verify(routeMapper).updateById(any(Route.class));
    }

    @Test
    void testAddLocationDataToRoute_RouteNotFound() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(null);

        List<LocationData> locationDataList = Arrays.asList(mockLocationData);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.addLocationDataToRoute(routeId, locationDataList);
        });

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper, never()).insertBatch(anyList());
    }

    @Test
    void testAddLocationDataToRoute_CompletedRoute() {
        // Arrange
        mockRoute.setEndTime(LocalDateTime.now()); // Make route completed
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);

        List<LocationData> locationDataList = Arrays.asList(mockLocationData);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.addLocationDataToRoute(routeId, locationDataList);
        });

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper, never()).insertBatch(anyList());
    }

    @Test
    void testCompleteRouteRecording_Success() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);

        // Create multiple route points for statistics calculation
        List<RoutePoint> routePoints = createTestRoutePoints();
        when(routePointMapper.findByRouteId(routeId)).thenReturn(routePoints);
        when(routeMapper.updateById(any(Route.class))).thenReturn(1);

        // Mock compression
        when(routePointMapper.findByRouteId(routeId)).thenReturn(routePoints);
        when(routePointMapper.deleteCompressedByRouteId(routeId)).thenReturn(0);
        when(routePointMapper.insertBatch(anyList())).thenReturn(1);

        // Act
        Route result = routeService.completeRouteRecording(
            routeId,
            new BigDecimal("37.7751"),
            new BigDecimal("-122.4196")
        );

        // Assert
        assertNotNull(result);
        assertNotNull(result.getEndTime());
        assertEquals(new BigDecimal("37.7751"), result.getEndLatitude());
        assertEquals(new BigDecimal("-122.4196"), result.getEndLongitude());
        assertTrue(result.getTotalDistance().compareTo(BigDecimal.ZERO) > 0);
        assertTrue(result.getTotalDuration() > 0);

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper).findByRouteId(routeId);
        verify(routeMapper).updateById(any(Route.class));
    }

    @Test
    void testCompleteRouteRecording_RouteNotFound() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(null);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.completeRouteRecording(
                routeId,
                new BigDecimal("37.7751"),
                new BigDecimal("-122.4196")
            );
        });

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper, never()).findByRouteId(routeId);
    }

    @Test
    void testCompleteRouteRecording_AlreadyCompleted() {
        // Arrange
        mockRoute.setEndTime(LocalDateTime.now()); // Already completed
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.completeRouteRecording(
                routeId,
                new BigDecimal("37.7751"),
                new BigDecimal("-122.4196")
            );
        });

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper, never()).findByRouteId(routeId);
    }

    @Test
    void testCompleteRouteRecording_NoRoutePoints() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routePointMapper.findByRouteId(routeId)).thenReturn(Arrays.asList());

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.completeRouteRecording(
                routeId,
                new BigDecimal("37.7751"),
                new BigDecimal("-122.4196")
            );
        });

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper).findByRouteId(routeId);
    }

    @Test
    void testCompressRoute_Success() {
        // Arrange
        List<RoutePoint> originalPoints = createTestRoutePoints();
        when(routePointMapper.findByRouteId(routeId)).thenReturn(originalPoints);
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routePointMapper.deleteCompressedByRouteId(routeId)).thenReturn(0);
        when(routePointMapper.insertBatch(anyList())).thenReturn(1);

        // Act
        List<RoutePoint> result = routeService.compressRoute(routeId);

        // Assert
        assertNotNull(result);
        assertTrue(result.size() <= originalPoints.size()); // Should be compressed

        verify(routePointMapper).findByRouteId(routeId);
        verify(routeMapper).selectById(routeId);
        verify(routePointMapper).deleteCompressedByRouteId(routeId);
        verify(routePointMapper).insertBatch(anyList());
    }

    @Test
    void testCompressRoute_TooFewPoints() {
        // Arrange
        List<RoutePoint> fewPoints = Arrays.asList(mockRoutePoint);
        when(routePointMapper.findByRouteId(routeId)).thenReturn(fewPoints);

        // Act
        List<RoutePoint> result = routeService.compressRoute(routeId);

        // Assert
        assertNotNull(result);
        assertEquals(fewPoints.size(), result.size()); // No compression for few points

        verify(routePointMapper).findByRouteId(routeId);
        verify(routePointMapper, never()).deleteCompressedByRouteId(routeId);
    }

    @Test
    void testGetRouteForVisualization_WithCompressedPoints() {
        // Arrange
        mockRoute.setCompressedPoints(5);
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routePointMapper.findCompressedByRouteId(routeId)).thenReturn(Arrays.asList(mockRoutePoint));

        // Act
        RouteService.RouteWithPoints result = routeService.getRouteForVisualization(routeId, true);

        // Assert
        assertNotNull(result);
        assertEquals(mockRoute, result.getRoute());
        assertNotNull(result.getPoints());
        assertEquals(1, result.getPoints().size());

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper).findCompressedByRouteId(routeId);
    }

    @Test
    void testGetRouteForVisualization_WithOriginalPoints() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routePointMapper.findByRouteId(routeId)).thenReturn(Arrays.asList(mockRoutePoint));

        // Act
        RouteService.RouteWithPoints result = routeService.getRouteForVisualization(routeId, false);

        // Assert
        assertNotNull(result);
        assertEquals(mockRoute, result.getRoute());
        assertNotNull(result.getPoints());

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper).findByRouteId(routeId);
    }

    @Test
    void testGetRouteForVisualization_RouteNotFound() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(null);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.getRouteForVisualization(routeId, true);
        });

        verify(routeMapper).selectById(routeId);
    }

    @Test
    void testGetElevationProfile() {
        // Arrange
        mockRoute.setTotalPoints(100);
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);

        List<RoutePointMapper.ElevationPoint> elevationPoints = Arrays.asList(
            new RoutePointMapper.ElevationPoint()
        );
        when(routePointMapper.getElevationProfile(eq(routeId), anyInt())).thenReturn(elevationPoints);

        // Act
        List<RoutePointMapper.ElevationPoint> result = routeService.getElevationProfile(routeId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper).getElevationProfile(eq(routeId), anyInt());
    }

    @Test
    void testUpdateRouteMetadata_Success() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routeMapper.updateMetadata(anyLong(), anyString(), anyString(), anyString(), anyString(), anyString()))
            .thenReturn(1);
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute); // For return value

        // Act
        Route result = routeService.updateRouteMetadata(
            routeId, userId, "Updated Name", "Updated Description",
            "running,outdoor", "sunny", "trail"
        );

        // Assert
        assertNotNull(result);

        verify(routeMapper, times(2)).selectById(routeId); // Called twice
        verify(routeMapper).updateMetadata(routeId, "Updated Name", "Updated Description",
            "running,outdoor", "sunny", "trail");
    }

    @Test
    void testUpdateRouteMetadata_WrongUser() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.updateRouteMetadata(
                routeId, 999L, "Updated Name", "Updated Description",
                "running,outdoor", "sunny", "trail"
            );
        });

        verify(routeMapper).selectById(routeId);
        verify(routeMapper, never()).updateMetadata(anyLong(), anyString(), anyString(), anyString(), anyString(), anyString());
    }

    @Test
    void testUpdateRoutePrivacy_Success() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routeMapper.updatePrivacySettings(routeId, true, "public")).thenReturn(1);
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute); // For return value

        // Act
        Route result = routeService.updateRoutePrivacy(routeId, userId, true, "public");

        // Assert
        assertNotNull(result);

        verify(routeMapper, times(2)).selectById(routeId);
        verify(routeMapper).updatePrivacySettings(routeId, true, "public");
    }

    @Test
    void testToggleFavorite_Success() {
        // Arrange
        mockRoute.setIsFavorite(false);
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routeMapper.updateFavoriteStatus(routeId, true)).thenReturn(1);
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute); // For return value

        // Act
        Route result = routeService.toggleFavorite(routeId, userId);

        // Assert
        assertNotNull(result);

        verify(routeMapper, times(2)).selectById(routeId);
        verify(routeMapper).updateFavoriteStatus(routeId, true);
    }

    @Test
    void testDeleteRoute_Success() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routePointMapper.deleteByRouteId(routeId)).thenReturn(1);
        when(routeMapper.deleteById(routeId)).thenReturn(1);

        // Act
        routeService.deleteRoute(routeId, userId);

        // Assert
        verify(routeMapper).selectById(routeId);
        verify(routePointMapper).deleteByRouteId(routeId);
        verify(routeMapper).deleteById(routeId);
    }

    @Test
    void testDeleteRoute_WrongUser() {
        // Arrange
        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            routeService.deleteRoute(routeId, 999L);
        });

        verify(routeMapper).selectById(routeId);
        verify(routePointMapper, never()).deleteByRouteId(routeId);
        verify(routeMapper, never()).deleteById(routeId);
    }

    @Test
    void testGetUserRoutes() {
        // Arrange
        RouteService.RouteFilter filter = new RouteService.RouteFilter();
        filter.name = "Test";
        filter.limit = 10;

        when(routeMapper.searchRoutesAdvanced(
            eq(userId), eq("Test"), any(), any(), any(), any(), any(), any(),
            any(), any(), any(), any(), any(), any(), any(), any(), any(), eq(10)
        )).thenReturn(Arrays.asList(mockRoute));

        // Act
        List<Route> result = routeService.getUserRoutes(userId, filter);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        verify(routeMapper).searchRoutesAdvanced(
            eq(userId), eq("Test"), any(), any(), any(), any(), any(), any(),
            any(), any(), any(), any(), any(), any(), any(), any(), any(), eq(10)
        );
    }

    @Test
    void testGetUserRouteStatistics() {
        // Arrange
        RouteMapper.RouteStatistics mockStats = new RouteMapper.RouteStatistics();
        when(routeMapper.getRouteStatistics(userId)).thenReturn(mockStats);

        // Act
        RouteMapper.RouteStatistics result = routeService.getUserRouteStatistics(userId);

        // Assert
        assertNotNull(result);
        assertEquals(mockStats, result);

        verify(routeMapper).getRouteStatistics(userId);
    }

    @Test
    void testGetRouteRecommendations() {
        // Arrange
        RouteService.RecommendationCriteria criteria = new RouteService.RecommendationCriteria();
        criteria.minDistance = 1000.0;
        criteria.maxDistance = 5000.0;
        criteria.targetDistance = 3000.0;
        criteria.limit = 5;

        when(routeMapper.getRouteRecommendations(
            eq(userId), eq(1000.0), eq(5000.0), eq(3000.0), any(), any(), any(), any(), eq(5)
        )).thenReturn(Arrays.asList(mockRoute));

        // Act
        List<Route> result = routeService.getRouteRecommendations(userId, criteria);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        verify(routeMapper).getRouteRecommendations(
            eq(userId), eq(1000.0), eq(5000.0), eq(3000.0), any(), any(), any(), any(), eq(5)
        );
    }

    // Helper method to create test route points
    private List<RoutePoint> createTestRoutePoints() {
        List<RoutePoint> points = new ArrayList<>();

        // Create 5 test points with realistic GPS coordinates
        double[][] coordinates = {
            {37.7749, -122.4194, 100.0}, // San Francisco
            {37.7750, -122.4195, 105.0},
            {37.7751, -122.4196, 110.0},
            {37.7752, -122.4197, 108.0},
            {37.7753, -122.4198, 115.0}
        };

        LocalDateTime baseTime = LocalDateTime.now().minusMinutes(10);

        for (int i = 0; i < coordinates.length; i++) {
            RoutePoint point = new RoutePoint();
            point.setId((long) (i + 1));
            point.setRouteId(routeId);
            point.setPointOrder(i);
            point.setLatitude(new BigDecimal(String.valueOf(coordinates[i][0])));
            point.setLongitude(new BigDecimal(String.valueOf(coordinates[i][1])));
            point.setAltitude(new BigDecimal(String.valueOf(coordinates[i][2])));
            point.setTimestamp(baseTime.plusMinutes(i * 2));
            point.setSpeed(new BigDecimal("2.5")); // 2.5 m/s
            point.setAccuracy(new BigDecimal("5.0"));
            point.setDistanceFromStart(new BigDecimal(String.valueOf(i * 50))); // 50m apart
            point.setIsCompressed(false);
            point.setIsWaypoint(false);

            points.add(point);
        }

        return points;
    }

    // Test compression settings selection
    @Test
    void testGetCompressionSettings() {
        // Test different activity types through route tags
        mockRoute.setTags("running,outdoor");
        routeService.compressRoute(routeId);

        mockRoute.setTags("cycling,road");
        routeService.compressRoute(routeId);

        mockRoute.setTags("hiking,trail");
        routeService.compressRoute(routeId);

        // Should use different compression settings based on tags
        // This tests the internal getCompressionSettings method indirectly
    }

    // Test edge cases

    @Test
    void testCalculateRouteMetrics_EmptyPoints() {
        // This tests the internal calculateRouteMetrics method
        // We can test this through addLocationDataToRoute with empty list

        when(routeMapper.selectById(routeId)).thenReturn(mockRoute);
        when(routePointMapper.countByRouteId(routeId)).thenReturn(0);
        when(routeMapper.updateById(any(Route.class))).thenReturn(1);

        // Act with empty list
        routeService.addLocationDataToRoute(routeId, Arrays.asList());

        // Assert - should not throw exception
        verify(routeMapper).selectById(routeId);
        verify(routePointMapper, never()).insertBatch(anyList());
    }

    @Test
    void testRouteWithPoints() {
        // Test the inner RouteWithPoints class
        Route route = mockRoute;
        List<RoutePoint> points = Arrays.asList(mockRoutePoint);

        RouteService.RouteWithPoints routeWithPoints = new RouteService.RouteWithPoints(route, points);

        assertEquals(route, routeWithPoints.getRoute());
        assertEquals(points, routeWithPoints.getPoints());

        // Test setters
        Route newRoute = new Route();
        List<RoutePoint> newPoints = Arrays.asList();

        routeWithPoints.setRoute(newRoute);
        routeWithPoints.setPoints(newPoints);

        assertEquals(newRoute, routeWithPoints.getRoute());
        assertEquals(newPoints, routeWithPoints.getPoints());
    }

    @Test
    void testRouteFilter() {
        // Test the RouteFilter inner class
        RouteService.RouteFilter filter = new RouteService.RouteFilter();

        filter.name = "Test Route";
        filter.tags = "running";
        filter.isFavorite = true;
        filter.minDistance = 1000.0;
        filter.maxDistance = 5000.0;
        filter.limit = 10;

        // Verify all fields can be set
        assertEquals("Test Route", filter.name);
        assertEquals("running", filter.tags);
        assertTrue(filter.isFavorite);
        assertEquals(1000.0, filter.minDistance);
        assertEquals(5000.0, filter.maxDistance);
        assertEquals(10, filter.limit);
    }

    @Test
    void testRecommendationCriteria() {
        // Test the RecommendationCriteria inner class
        RouteService.RecommendationCriteria criteria = new RouteService.RecommendationCriteria();

        criteria.minDistance = 1000.0;
        criteria.maxDistance = 5000.0;
        criteria.targetDistance = 3000.0;
        criteria.preferredSurfaceTypes = Arrays.asList("road", "trail");
        criteria.maxElevationGain = 200.0;
        criteria.excludeTags = Arrays.asList("difficult");
        criteria.limit = 5;

        // Verify all fields can be set
        assertEquals(1000.0, criteria.minDistance);
        assertEquals(5000.0, criteria.maxDistance);
        assertEquals(3000.0, criteria.targetDistance);
        assertEquals(2, criteria.preferredSurfaceTypes.size());
        assertEquals(200.0, criteria.maxElevationGain);
        assertEquals(1, criteria.excludeTags.size());
        assertEquals(5, criteria.limit);
    }
}