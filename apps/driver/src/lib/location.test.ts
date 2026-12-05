import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock expo-location before importing
vi.mock('expo-location', () => ({
  default: {},
  requestForegroundPermissionsAsync: vi.fn(),
  getCurrentPositionAsync: vi.fn(),
  watchPositionAsync: vi.fn(),
  Accuracy: { High: 4 },
}));

// Mock supabase
vi.mock('./supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      upsert: vi.fn(() => Promise.resolve({ data: null, error: null })),
    })),
  },
}));

// Now import the module after mocking
import { LocationError, distanceMetres, isWithinPickupGeofence, type LatLng } from './location';

describe('LocationError', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a LocationError with permission_denied code', () => {
    const error = new LocationError('Permission denied', 'permission_denied');
    expect(error.name).toBe('LocationError');
    expect(error.code).toBe('permission_denied');
    expect(error.message).toBe('Permission denied');
    expect(error).toBeInstanceOf(Error);
  });

  it('creates a LocationError with push_failed code', () => {
    const error = new LocationError('Push failed', 'push_failed');
    expect(error.name).toBe('LocationError');
    expect(error.code).toBe('push_failed');
    expect(error.message).toBe('Push failed');
    expect(error).toBeInstanceOf(Error);
  });

  it('creates a LocationError with unknown code', () => {
    const error = new LocationError('Test error', 'unknown');
    expect(error.code).toBe('unknown');
    expect(error).toBeInstanceOf(Error);
  });
});

describe('distanceMetres', () => {
  it('calculates zero distance for identical coordinates', () => {
    const loc: LatLng = { latitude: 0, longitude: 0 };
    expect(distanceMetres(loc, loc)).toBe(0);
  });

  it('calculates approximate straight-line distance between Lagos and Abuja (~525 km)', () => {
    const lagos: LatLng = { latitude: 6.5244, longitude: 3.3792 };
    const abuja: LatLng = { latitude: 9.0765, longitude: 7.3986 };
    const distance = distanceMetres(lagos, abuja);
    // Straight-line distance is ~525 km (road is longer). Haversine accurate to ~0.5%.
    expect(distance).toBeGreaterThan(515_000);
    expect(distance).toBeLessThan(535_000);
  });

  it('calculates small distances for nearby coordinates', () => {
    const pickup: LatLng = { latitude: 6.5244, longitude: 3.3792 };
    const nearby: LatLng = { latitude: 6.52445, longitude: 3.3792 }; // ~5m apart
    const distance = distanceMetres(pickup, nearby);
    expect(distance).toBeGreaterThan(4);
    expect(distance).toBeLessThan(6);
  });

  it('calculates symmetric distance (order does not matter)', () => {
    const pointA: LatLng = { latitude: 6.5244, longitude: 3.3792 };
    const pointB: LatLng = { latitude: 9.0765, longitude: 7.3986 };
    const distAB = distanceMetres(pointA, pointB);
    const distBA = distanceMetres(pointB, pointA);
    expect(distAB).toBe(distBA);
  });
});

describe('isWithinPickupGeofence', () => {
  const pickup: LatLng = { latitude: 6.5244, longitude: 3.3792 };

  it('returns true when driver is at pickup location', () => {
    expect(isWithinPickupGeofence(pickup, pickup, 100)).toBe(true);
  });

  it('returns true when driver is within default 100m radius', () => {
    const nearby: LatLng = { latitude: 6.5244 + 0.0005, longitude: 3.3792 }; // ~55m away
    expect(isWithinPickupGeofence(nearby, pickup)).toBe(true);
  });

  it('returns false when driver is outside default 100m radius', () => {
    const faraway: LatLng = { latitude: 6.5244 + 0.002, longitude: 3.3792 }; // ~220m away
    expect(isWithinPickupGeofence(faraway, pickup)).toBe(false);
  });

  it('respects custom radius parameter', () => {
    const point: LatLng = { latitude: 6.5244 + 0.001, longitude: 3.3792 }; // ~110m away
    expect(isWithinPickupGeofence(point, pickup, 100)).toBe(false);
    expect(isWithinPickupGeofence(point, pickup, 150)).toBe(true);
  });

  it('handles near-boundary distances correctly', () => {
    // At 6.5N, 1 degree latitude is about 110,588 m, so 0.00085 deg is about 94 m
    // and 0.00095 deg is about 105 m. Both are safely away from the 100 m edge.
    const nearInside: LatLng = { latitude: 6.5244 + 0.00085, longitude: 3.3792 };
    const nearOutside: LatLng = { latitude: 6.5244 + 0.00095, longitude: 3.3792 };
    expect(isWithinPickupGeofence(nearInside, pickup, 100)).toBe(true);
    expect(isWithinPickupGeofence(nearOutside, pickup, 100)).toBe(false);
  });
});

