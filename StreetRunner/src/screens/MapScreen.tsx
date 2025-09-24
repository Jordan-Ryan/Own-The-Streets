import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation, { GeoPosition } from 'react-native-geolocation-service';
import { PERMISSIONS, RESULTS, check, request } from 'react-native-permissions';
import { useApp } from '../context/AppContext';
import { Coordinate, StreetOwnership } from '../types';

const { width, height } = Dimensions.get('window');

const MapScreen: React.FC = () => {
  const { state } = useApp();
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState({
    latitude: 40.7128,
    longitude: -74.0060,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [userLocation, setUserLocation] = useState<Coordinate | null>(null);
  const [ownedStreets, setOwnedStreets] = useState<StreetOwnership[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [routeCoords, setRouteCoords] = useState<Coordinate[]>([]);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    requestLocationPermission().then((granted) => {
      if (granted) {
        getCurrentLocation();
      }
    });
    loadOwnedStreets();

    return () => {
      stopTracking();
    };
  }, []);

  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      });
      if (!permission) return false;

      let status = await check(permission);
      if (status === RESULTS.DENIED || status === RESULTS.BLOCKED) {
        status = await request(permission);
      }
      return status === RESULTS.GRANTED;
    } catch (e) {
      return false;
    }
  };

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        setRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      },
      (error) => {
        console.log('Error getting location:', error);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const loadOwnedStreets = () => {
    // Mock owned streets data
    const mockStreets: StreetOwnership[] = [
      {
        id: 'own_1',
        streetId: 'street_1',
        streetName: 'Oak Street',
        userId: state.user?.id || 'user_1',
        userName: state.user?.name || 'You',
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
        points: 150,
        distance: 1.2,
        isActive: true,
        color: '#FF6B6B',
      },
      {
        id: 'own_2',
        streetId: 'street_2',
        streetName: 'Pine Avenue',
        userId: 'user_2',
        userName: 'John Doe',
        startTime: new Date(Date.now() - 1 * 60 * 60 * 1000),
        points: 200,
        distance: 1.8,
        isActive: true,
        color: '#4ECDC4',
      },
    ];
    setOwnedStreets(mockStreets);
  };

  const generateStreetCoordinates = (streetId: string): Coordinate[] => {
    // Generate mock street coordinates
    const baseLat = region.latitude;
    const baseLon = region.longitude;
    
    return [
      { latitude: baseLat, longitude: baseLon },
      { latitude: baseLat + 0.005, longitude: baseLon + 0.005 },
      { latitude: baseLat + 0.01, longitude: baseLon + 0.01 },
    ];
  };

  const toggleTracking = async () => {
    if (!isTracking) {
      const granted = await requestLocationPermission();
      if (!granted) return;
      startTracking();
    } else {
      stopTracking();
    }
  };

  const startTracking = () => {
    setIsTracking(true);
    setRouteCoords([]);
    watchIdRef.current = Geolocation.watchPosition(
      (position: GeoPosition) => {
        const { latitude, longitude } = position.coords;
        const newCoord: Coordinate = { latitude, longitude };
        setUserLocation(newCoord);
        setRouteCoords((prev) => [...prev, newCoord]);
      },
      (error) => {
        console.log('Tracking error:', error);
      },
      { enableHighAccuracy: true, distanceFilter: 5, interval: 2000, fastestInterval: 1000 }
    );
  };

  const stopTracking = () => {
    setIsTracking(false);
    if (watchIdRef.current != null) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  const centerOnUser = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        showsUserLocation={true}
        showsMyLocationButton={false}
        onRegionChangeComplete={setRegion}
      >
        {/* User location marker */}
        {userLocation && (
          <Marker
            coordinate={userLocation}
            title="Your Location"
            pinColor="blue"
          />
        )}

        {/* Live route while tracking */}
        {routeCoords.length > 1 && (
          <Polyline coordinates={routeCoords} strokeColor="#007bff" strokeWidth={4} />
        )}

        {/* Owned streets */}
        {ownedStreets.map((street) => {
          const coordinates = generateStreetCoordinates(street.streetId);
          return (
            <React.Fragment key={street.id}>
              <Polyline
                coordinates={coordinates}
                strokeColor={street.color}
                strokeWidth={6}
                lineDashPattern={street.userId === state.user?.id ? [] : [5, 5]}
              />
              <Marker
                coordinate={coordinates[0]}
                title={street.streetName}
                description={`Owned by ${street.userName}`}
                pinColor={street.userId === state.user?.id ? 'green' : 'red'}
              />
            </React.Fragment>
          );
        })}
      </MapView>

      {/* Map Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={centerOnUser}>
          <Text style={styles.controlIcon}>📍</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.trackButton, isTracking && styles.trackButtonActive]} 
          onPress={toggleTracking}
        >
          <Text style={styles.trackButtonText}>
            {isTracking ? 'Stop Run' : 'Start Run'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#28A745' }]} />
          <Text style={styles.legendText}>Your Streets</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#DC3545' }]} />
          <Text style={styles.legendText}>Others' Streets</Text>
        </View>
      </View>

      {/* Street List */}
      <View style={styles.streetList}>
        <Text style={styles.streetListTitle}>Nearby Streets</Text>
        {ownedStreets.map((street) => (
          <View key={street.id} style={styles.streetItem}>
            <View style={[styles.streetColor, { backgroundColor: street.color }]} />
            <View style={styles.streetInfo}>
              <Text style={styles.streetName}>{street.streetName}</Text>
              <Text style={styles.streetOwner}>
                {street.userId === state.user?.id ? 'You' : street.userName}
              </Text>
            </View>
            <Text style={styles.streetPoints}>{street.points} pts</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    top: 20,
    right: 20,
    alignItems: 'center',
  },
  controlButton: {
    backgroundColor: '#FFFFFF',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    marginBottom: 10,
  },
  controlIcon: {
    fontSize: 20,
  },
  trackButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  trackButtonActive: {
    backgroundColor: '#DC3545',
  },
  trackButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  legend: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#212529',
  },
  streetList: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    maxHeight: height * 0.3,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  streetListTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 15,
  },
  streetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  streetColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  streetInfo: {
    flex: 1,
  },
  streetName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  streetOwner: {
    fontSize: 14,
    color: '#6C757D',
  },
  streetPoints: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#28A745',
  },
});

export default MapScreen;