import { Platform, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@openride/ui';
import { distanceMetres, type LatLng } from '../lib/location';

interface MapViewProps {
  driverLocation: LatLng | null;
  pickupLocation: LatLng | null;
  dropoffLocation: LatLng | null;
  pickupAddress: string;
  dropoffAddress: string;
}

/**
 * Map component showing driver location, pickup, and dropoff points.
 * On web/preview: shows a text-based summary since maps typically require external setup.
 * On native (Expo): would integrate MapView, but for Expo Go we use fallback.
 */
export function TripMapView({
  driverLocation,
  pickupLocation,
  dropoffLocation,
  pickupAddress,
  dropoffAddress,
}: MapViewProps) {
  const hasAllCoordinates = driverLocation && pickupLocation && dropoffLocation;

  if (!hasAllCoordinates) {
    return (
      <View style={styles.container}>
        <Text style={styles.placeholder}>Loading map...</Text>
      </View>
    );
  }

  // Calculate distances for display
  const distanceToPickupM = driverLocation && pickupLocation ? distanceMetres(driverLocation, pickupLocation) : null;
  const distancePickupToDropoffM =
    pickupLocation && dropoffLocation ? distanceMetres(pickupLocation, dropoffLocation) : null;

  // On web or when in browser preview, show a text-based map summary
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.webFallback}>
          <Text style={styles.heading}>Trip Map (Web Preview)</Text>

          <View style={styles.section}>
            <Text style={styles.label}>Your Location</Text>
            <Text style={styles.coordinate}>
              {driverLocation?.latitude.toFixed(4)}, {driverLocation?.longitude.toFixed(4)}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Pickup ({pickupAddress})</Text>
            <Text style={styles.coordinate}>
              {pickupLocation?.latitude.toFixed(4)}, {pickupLocation?.longitude.toFixed(4)}
            </Text>
            {distanceToPickupM !== null && (
              <Text style={styles.distance}>
                {distanceToPickupM < 1000 ? `${Math.round(distanceToPickupM)}m away` : `${(distanceToPickupM / 1000).toFixed(1)}km away`}
              </Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Dropoff ({dropoffAddress})</Text>
            <Text style={styles.coordinate}>
              {dropoffLocation?.latitude.toFixed(4)}, {dropoffLocation?.longitude.toFixed(4)}
            </Text>
            {distancePickupToDropoffM !== null && (
              <Text style={styles.distance}>
                {distancePickupToDropoffM < 1000
                  ? `${Math.round(distancePickupToDropoffM)}m trip distance`
                  : `${(distancePickupToDropoffM / 1000).toFixed(1)}km trip distance`}
              </Text>
            )}
          </View>

          <Text style={styles.note}>
            For turn-by-turn navigation, tap the &quot;Navigate to {distanceToPickupM !== null && distanceToPickupM <= 100 ? 'destination' : 'pickup'}&quot; button below.
          </Text>
        </View>
      </View>
    );
  }

  // Native (Expo Go) - show distance summary with markers
  return (
    <View style={styles.container}>
      <View style={styles.nativeMapPlaceholder}>
        <Text style={styles.heading}>Trip Route</Text>

        <View style={styles.marker}>
          <Text style={styles.markerLabel}>📍 You</Text>
          <Text style={styles.markerAddress}>{driverLocation?.latitude.toFixed(3)}, {driverLocation?.longitude.toFixed(3)}</Text>
        </View>

        <View style={styles.distanceRow}>
          {distanceToPickupM !== null && (
            <Text style={styles.distanceText}>
              {distanceToPickupM < 1000 ? `${Math.round(distanceToPickupM)}m` : `${(distanceToPickupM / 1000).toFixed(1)}km`}
            </Text>
          )}
        </View>

        <View style={styles.marker}>
          <Text style={styles.markerLabel}>🎯 Pickup</Text>
          <Text style={styles.markerAddress}>{pickupAddress}</Text>
        </View>

        {distancePickupToDropoffM !== null && (
          <>
            <View style={styles.distanceRow}>
              <Text style={styles.distanceText}>
                {distancePickupToDropoffM < 1000
                  ? `${Math.round(distancePickupToDropoffM)}m`
                  : `${(distancePickupToDropoffM / 1000).toFixed(1)}km`}
              </Text>
            </View>

            <View style={styles.marker}>
              <Text style={styles.markerLabel}>📍 Dropoff</Text>
              <Text style={styles.markerAddress}>{dropoffAddress}</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 300,
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  webFallback: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.surfaceMuted,
  },
  nativeMapPlaceholder: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  heading: {
    fontSize: typography.size.lg,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.size.sm,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  coordinate: {
    fontSize: typography.size.sm,
    fontFamily: 'monospace',
    color: colors.text,
  },
  distance: {
    fontSize: typography.size.sm,
    color: colors.brand,
    fontWeight: '500',
    marginTop: spacing.xs,
  },
  note: {
    fontSize: typography.size.sm,
    color: colors.textMuted,
    marginTop: spacing.md,
    fontStyle: 'italic',
  },
  marker: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.sm,
    paddingVertical: spacing.sm,
  },
  markerLabel: {
    fontSize: typography.size.md,
    marginRight: spacing.sm,
  },
  markerAddress: {
    flex: 1,
    fontSize: typography.size.sm,
  },
  distanceRow: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  distanceText: {
    fontSize: typography.size.md,
    fontWeight: '600',
    color: colors.brand,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: typography.size.md,
    color: colors.textMuted,
  },
});
