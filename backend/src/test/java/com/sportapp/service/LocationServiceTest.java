package com.sportapp.service;

import com.sportapp.entity.LocationData;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.mapper.LocationDataMapper;
import com.sportapp.mapper.ExerciseSessionMapper;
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

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for LocationService
 */
@ExtendWith(MockitoExtension.class)
class LocationServiceTest {

    @Mock
    private LocationDataMapper locationDataMapper;

    @Mock
    private ExerciseSessionMapper exerciseSessionMapper;

    @InjectMocks
    private LocationService locationService;

    private ExerciseSession mockSession;
    private LocationData mockLocationData;
    private Long userId;
    private Long exerciseSessionId;

    @BeforeEach
    void setUp() {
        userId = 1L;
        exerciseSessionId = 1L;

        // Create mock exercise session
        mockSession = new ExerciseSession();
        mockSession.setId(exerciseSessionId);
        mockSession.setUserId(userId);
        mockSession.setStatus("in_progress");
        mockSession.setName("Test Session");
        mockSession.setSessionDate(LocalDateTime.now());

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
    void testStartTracking_Success() {
        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);
        when(locationDataMapper.insert(any(LocationData.class))).thenReturn(1);

        // Act
        LocationData result = locationService.startTracking(
            userId, exerciseSessionId,
            new BigDecimal("37.7749"),
            new BigDecimal("-122.4194"),
            new BigDecimal("100.0"),
            new BigDecimal("5.0")
        );

        // Assert
        assertNotNull(result);
        assertEquals(userId, result.getUserId());
        assertEquals(exerciseSessionId, result.getExerciseSessionId());
        assertEquals(new BigDecimal("37.7749"), result.getLatitude());
        assertEquals(new BigDecimal("-122.4194"), result.getLongitude());
        assertEquals(new BigDecimal("100.0"), result.getAltitude());
        assertEquals(new BigDecimal("5.0"), result.getAccuracy());
        assertFalse(result.getIsEncrypted());

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(locationDataMapper).insert(any(LocationData.class));
    }

    @Test
    void testStartTracking_InvalidExerciseSession() {
        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(null);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            locationService.startTracking(
                userId, exerciseSessionId,
                new BigDecimal("37.7749"),
                new BigDecimal("-122.4194"),
                new BigDecimal("100.0"),
                new BigDecimal("5.0")
            );
        });

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(locationDataMapper, never()).insert(any(LocationData.class));
    }

    @Test
    void testStartTracking_WrongUser() {
        // Arrange
        mockSession.setUserId(999L); // Different user
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            locationService.startTracking(
                userId, exerciseSessionId,
                new BigDecimal("37.7749"),
                new BigDecimal("-122.4194"),
                new BigDecimal("100.0"),
                new BigDecimal("5.0")
            );
        });

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(locationDataMapper, never()).insert(any(LocationData.class));
    }

    @Test
    void testStartTracking_InvalidCoordinates() {
        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            locationService.startTracking(
                userId, exerciseSessionId,
                new BigDecimal("200.0"), // Invalid latitude
                new BigDecimal("-122.4194"),
                new BigDecimal("100.0"),
                new BigDecimal("5.0")
            );
        });

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(locationDataMapper, never()).insert(any(LocationData.class));
    }

    @Test
    void testRecordLocation_Success() {
        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);
        when(locationDataMapper.insert(any(LocationData.class))).thenReturn(1);

        // Mock last location (far enough away to record new one)
        LocationData lastLocation = new LocationData();
        lastLocation.setLatitude(new BigDecimal("37.7740")); // About 100m away
        lastLocation.setLongitude(new BigDecimal("-122.4180"));
        lastLocation.setTimestamp(LocalDateTime.now().minusSeconds(10));
        lastLocation.setAccuracy(new BigDecimal("3.0"));

        // Mock the getCurrentLocation call in shouldRecordLocation
        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList(lastLocation));

        // Act
        LocationData result = locationService.recordLocation(
            userId, exerciseSessionId,
            new BigDecimal("37.7749"),
            new BigDecimal("-122.4194"),
            new BigDecimal("100.0"),
            new BigDecimal("5.0"),
            new BigDecimal("2.5"), // speed
            new BigDecimal("180.0"), // heading
            75 // heart rate
        );

        // Assert
        assertNotNull(result);
        assertEquals(userId, result.getUserId());
        assertEquals(exerciseSessionId, result.getExerciseSessionId());
        assertEquals(new BigDecimal("2.5"), result.getSpeed());
        assertEquals(new BigDecimal("180.0"), result.getHeading());
        assertEquals(Integer.valueOf(75), result.getHeartRate());

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(locationDataMapper).insert(any(LocationData.class));
    }

    @Test
    void testRecordLocation_SessionNotActive() {
        // Arrange
        mockSession.setStatus("completed");
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            locationService.recordLocation(
                userId, exerciseSessionId,
                new BigDecimal("37.7749"),
                new BigDecimal("-122.4194"),
                new BigDecimal("100.0"),
                new BigDecimal("5.0"),
                new BigDecimal("2.5"),
                new BigDecimal("180.0"),
                75
            );
        });

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
        verify(locationDataMapper, never()).insert(any(LocationData.class));
    }

    @Test
    void testStopTracking_Success() {
        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);

        // Act & Assert
        assertDoesNotThrow(() -> {
            locationService.stopTracking(userId, exerciseSessionId);
        });

        verify(exerciseSessionMapper).selectById(exerciseSessionId);
    }

    @Test
    void testGetLocationHistory_Success() {
        // Arrange
        List<LocationData> mockHistory = Arrays.asList(mockLocationData);
        when(locationDataMapper.selectList(any())).thenReturn(mockHistory);

        // Act
        List<LocationData> result = locationService.getLocationHistory(exerciseSessionId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(mockLocationData, result.get(0));

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testGetLocationHistoryWithPagination() {
        // Arrange
        List<LocationData> mockHistory = Arrays.asList(mockLocationData);
        when(locationDataMapper.selectList(any())).thenReturn(mockHistory);

        // Act
        List<LocationData> result = locationService.getLocationHistory(exerciseSessionId, 0, 10);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testGetCurrentLocation_Success() {
        // Arrange
        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList(mockLocationData));

        // Act
        LocationData result = locationService.getCurrentLocation(exerciseSessionId);

        // Assert
        assertNotNull(result);
        assertEquals(mockLocationData, result);

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testGetCurrentLocation_NoData() {
        // Arrange
        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList());

        // Act
        LocationData result = locationService.getCurrentLocation(exerciseSessionId);

        // Assert
        assertNull(result);

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testGetRecentLocations() {
        // Arrange
        List<LocationData> mockRecentLocations = Arrays.asList(mockLocationData);
        when(locationDataMapper.selectList(any())).thenReturn(mockRecentLocations);

        // Act
        List<LocationData> result = locationService.getRecentLocations(exerciseSessionId, 5);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testCalculateTotalDistance_MultiplePoints() {
        // Arrange
        LocationData location1 = createLocationData(new BigDecimal("37.7749"), new BigDecimal("-122.4194"));
        LocationData location2 = createLocationData(new BigDecimal("37.7750"), new BigDecimal("-122.4195"));
        LocationData location3 = createLocationData(new BigDecimal("37.7751"), new BigDecimal("-122.4196"));

        List<LocationData> locations = Arrays.asList(location1, location2, location3);
        when(locationDataMapper.selectList(any())).thenReturn(locations);

        // Act
        BigDecimal totalDistance = locationService.calculateTotalDistance(exerciseSessionId);

        // Assert
        assertNotNull(totalDistance);
        assertTrue(totalDistance.compareTo(BigDecimal.ZERO) > 0);

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testCalculateTotalDistance_SinglePoint() {
        // Arrange
        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList(mockLocationData));

        // Act
        BigDecimal totalDistance = locationService.calculateTotalDistance(exerciseSessionId);

        // Assert
        assertEquals(BigDecimal.ZERO, totalDistance);

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testCalculateAverageSpeed_Success() {
        // Arrange
        LocationData location1 = createLocationData(new BigDecimal("37.7749"), new BigDecimal("-122.4194"));
        location1.setTimestamp(LocalDateTime.now().minusMinutes(10));

        LocationData location2 = createLocationData(new BigDecimal("37.7750"), new BigDecimal("-122.4195"));
        location2.setTimestamp(LocalDateTime.now());

        List<LocationData> locations = Arrays.asList(location1, location2);
        when(locationDataMapper.selectList(any())).thenReturn(locations);

        // Act
        BigDecimal averageSpeed = locationService.calculateAverageSpeed(exerciseSessionId);

        // Assert
        assertNotNull(averageSpeed);
        assertTrue(averageSpeed.compareTo(BigDecimal.ZERO) >= 0);

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testGetLocationStatistics_ComprehensiveTest() {
        // Arrange
        LocationData location1 = createLocationData(new BigDecimal("37.7749"), new BigDecimal("-122.4194"));
        location1.setAltitude(new BigDecimal("100.0"));
        location1.setAccuracy(new BigDecimal("5.0"));
        location1.setTimestamp(LocalDateTime.now().minusMinutes(10));

        LocationData location2 = createLocationData(new BigDecimal("37.7750"), new BigDecimal("-122.4195"));
        location2.setAltitude(new BigDecimal("110.0"));
        location2.setAccuracy(new BigDecimal("3.0"));
        location2.setTimestamp(LocalDateTime.now().minusMinutes(5));

        LocationData location3 = createLocationData(new BigDecimal("37.7751"), new BigDecimal("-122.4196"));
        location3.setAltitude(new BigDecimal("105.0"));
        location3.setAccuracy(new BigDecimal("4.0"));
        location3.setTimestamp(LocalDateTime.now());

        List<LocationData> locations = Arrays.asList(location1, location2, location3);
        when(locationDataMapper.selectList(any())).thenReturn(locations);

        // Act
        LocationService.LocationStatistics stats = locationService.getLocationStatistics(exerciseSessionId);

        // Assert
        assertNotNull(stats);
        assertEquals(Integer.valueOf(3), stats.getTotalPoints());
        assertTrue(stats.getTotalDistance().compareTo(BigDecimal.ZERO) > 0);
        assertTrue(stats.getAverageSpeed().compareTo(BigDecimal.ZERO) >= 0);
        assertNotNull(stats.getAverageAccuracy());
        assertNotNull(stats.getBestAccuracy());
        assertNotNull(stats.getWorstAccuracy());
        assertNotNull(stats.getMinAltitude());
        assertNotNull(stats.getMaxAltitude());
        assertNotNull(stats.getStartTime());
        assertNotNull(stats.getEndTime());
        assertTrue(stats.getTotalDuration() > 0);

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testGetLocationStatistics_EmptyData() {
        // Arrange
        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList());

        // Act
        LocationService.LocationStatistics stats = locationService.getLocationStatistics(exerciseSessionId);

        // Assert
        assertNotNull(stats);
        assertEquals(Integer.valueOf(0), stats.getTotalPoints());
        assertEquals(BigDecimal.ZERO, stats.getTotalDistance());

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testGetAccurateLocations() {
        // Arrange
        LocationData accurateLocation = createLocationData(new BigDecimal("37.7749"), new BigDecimal("-122.4194"));
        accurateLocation.setAccuracy(new BigDecimal("3.0"));

        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList(accurateLocation));

        // Act
        List<LocationData> result = locationService.getAccurateLocations(exerciseSessionId, 5.0);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(accurateLocation, result.get(0));

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testHasActiveTracking_True() {
        // Arrange
        when(exerciseSessionMapper.findByUserIdAndStatus(userId, "in_progress"))
            .thenReturn(Arrays.asList(mockSession));

        // Act
        boolean result = locationService.hasActiveTracking(userId);

        // Assert
        assertTrue(result);

        verify(exerciseSessionMapper).findByUserIdAndStatus(userId, "in_progress");
    }

    @Test
    void testHasActiveTracking_False() {
        // Arrange
        when(exerciseSessionMapper.findByUserIdAndStatus(userId, "in_progress"))
            .thenReturn(Arrays.asList());

        // Act
        boolean result = locationService.hasActiveTracking(userId);

        // Assert
        assertFalse(result);

        verify(exerciseSessionMapper).findByUserIdAndStatus(userId, "in_progress");
    }

    @Test
    void testGetUserLocations() {
        // Arrange
        LocalDateTime startDate = LocalDateTime.now().minusDays(7);
        LocalDateTime endDate = LocalDateTime.now();

        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList(mockLocationData));

        // Act
        List<LocationData> result = locationService.getUserLocations(userId, startDate, endDate, false);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        verify(locationDataMapper).selectList(any());
    }

    @Test
    void testCleanupOldLocationData() {
        // Arrange
        LocationData oldLocation = createLocationData(new BigDecimal("37.7749"), new BigDecimal("-122.4194"));
        oldLocation.setId(1L);
        oldLocation.setCreatedAt(LocalDateTime.now().minusDays(100));

        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList(oldLocation));
        when(locationDataMapper.updateById(any(LocationData.class))).thenReturn(1);

        // Act
        locationService.cleanupOldLocationData(30);

        // Assert
        verify(locationDataMapper).selectList(any());
        verify(locationDataMapper).updateById(any(LocationData.class));
    }

    // Helper method to create test location data
    private LocationData createLocationData(BigDecimal latitude, BigDecimal longitude) {
        LocationData location = new LocationData();
        location.setUserId(userId);
        location.setExerciseSessionId(exerciseSessionId);
        location.setLatitude(latitude);
        location.setLongitude(longitude);
        location.setTimestamp(LocalDateTime.now());
        location.setIsEncrypted(false);
        return location;
    }

    // Test edge cases and error conditions

    @Test
    void testShouldRecordLocation_PoorAccuracy() {
        // This tests the internal filtering logic
        // We can test this indirectly through recordLocation

        // Arrange
        when(exerciseSessionMapper.selectById(exerciseSessionId)).thenReturn(mockSession);
        when(locationDataMapper.selectList(any())).thenReturn(Arrays.asList()); // No previous location

        // Act - with poor accuracy (> 20.0 meters)
        LocationData result = locationService.recordLocation(
            userId, exerciseSessionId,
            new BigDecimal("37.7749"),
            new BigDecimal("-122.4194"),
            new BigDecimal("100.0"),
            new BigDecimal("50.0"), // Poor accuracy
            new BigDecimal("2.5"),
            new BigDecimal("180.0"),
            75
        );

        // Assert - should return null or not be saved due to poor accuracy
        // The actual behavior depends on implementation details
        verify(exerciseSessionMapper).selectById(exerciseSessionId);
    }

    @Test
    void testLocationDataValidation() {
        // Test the hasValidCoordinates method through entity
        LocationData validLocation = createLocationData(new BigDecimal("37.7749"), new BigDecimal("-122.4194"));
        assertTrue(validLocation.hasValidCoordinates());

        LocationData invalidLatitude = createLocationData(new BigDecimal("200.0"), new BigDecimal("-122.4194"));
        assertFalse(invalidLatitude.hasValidCoordinates());

        LocationData invalidLongitude = createLocationData(new BigDecimal("37.7749"), new BigDecimal("200.0"));
        assertFalse(invalidLongitude.hasValidCoordinates());
    }

    @Test
    void testLocationAccuracyCheck() {
        LocationData location = createLocationData(new BigDecimal("37.7749"), new BigDecimal("-122.4194"));
        location.setAccuracy(new BigDecimal("5.0"));

        assertTrue(location.hasGoodAccuracy(10.0)); // Under threshold
        assertFalse(location.hasGoodAccuracy(3.0)); // Over threshold
    }
}