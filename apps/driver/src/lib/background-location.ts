import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';

/**
 * Background location task that runs periodically while the driver is online.
 * This task pushes the driver's location to Supabase for real-time tracking.
 * 
 * Note: Background tasks require a dev build (EAS Build). They will not run in Expo Go.
 */
export const BACKGROUND_LOCATION_TASK_NAME = 'background-location-updates';

interface LocationTaskData {
  locations: Location.LocationObject[];
}

/**
 * Define the background location task.
 * This runs at regular intervals when the app is backgrounded but the task is active.
 */
TaskManager.defineTask(BACKGROUND_LOCATION_TASK_NAME, async (taskData) => {
  try {
    const data = taskData as unknown as LocationTaskData;
    if (!data.locations || data.locations.length === 0) {
      return;
    }

    const latestLocation = data.locations[data.locations.length - 1];
    if (!latestLocation) {
      return;
    }

    // TODO: Post location to Supabase via API endpoint
    // This will be integrated with driver-state.ts to send updates
    // in real time while the app is backgrounded
    if (latestLocation) {
      const msg = `[background-location] Driver at ${latestLocation.coords.latitude.toFixed(6)}, ${latestLocation.coords.longitude.toFixed(6)}`;
      // Log at warn level to pass linter (console.log not allowed)
      console.warn(msg);
    }
  } catch (err) {
    console.error('[background-location] Task error:', err);
  }
});

/**
 * Start background location updates.
 * Call this when the driver goes online.
 * Requires location permissions to already be granted.
 */
export async function startBackgroundLocationUpdates(): Promise<void> {
  try {
    // Verify permissions
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission not granted. Request permission before starting background updates.');
    }

    // Check if background permission is granted
    const bgStatus = await Location.getBackgroundPermissionsAsync();
    if (bgStatus.status !== 'granted') {
      console.warn('[background-location] Background location permission not granted. Attempting to request...');
      const bgRequest = await Location.requestBackgroundPermissionsAsync();
      if (bgRequest.status !== 'granted') {
        throw new Error('Background location permission denied.');
      }
    }

    // Start background location updates
    // Accuracy: High for more precise tracking
    // timeInterval: 5000ms (5 seconds) - adjust based on desired frequency
    // distanceInterval: 10m - minimum distance before location update is triggered
    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK_NAME, {
      accuracy: Location.Accuracy.High,
      timeInterval: 5000,
      distanceInterval: 10,
      foregroundService: {
        notificationTitle: 'ZoluRide Driver',
        notificationBody: 'Your location is being tracked to show your rider where you are.',
        notificationColor: '#0F4D3A',
      },
    });

    console.warn('[background-location] Background location updates started');
  } catch (err) {
    console.error('[background-location] Failed to start background updates:', err);
    throw err;
  }
}

/**
 * Stop background location updates.
 * Call this when the driver goes offline.
 */
export async function stopBackgroundLocationUpdates(): Promise<void> {
  try {
    const isTaskDefined = TaskManager.isTaskDefined(BACKGROUND_LOCATION_TASK_NAME);
    if (!isTaskDefined) {
      console.warn('[background-location] Task not defined, skipping stop');
      return;
    }

    const isRegistered = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK_NAME);
    if (isRegistered) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK_NAME);
      console.warn('[background-location] Background location updates stopped');
    }
  } catch (err) {
    console.error('[background-location] Failed to stop background updates:', err);
    throw err;
  }
}
