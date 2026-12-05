// Copyright (c) 2026 ZOLU Technologies Ltd. All rights reserved.

import type { Session } from '@supabase/supabase-js';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ActiveTripScreen } from './src/screens/ActiveTripScreen';
import { DocumentsScreen } from './src/screens/DocumentsScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { OfferScreen } from './src/screens/OfferScreen';
import { PhoneAuthScreen } from './src/screens/PhoneAuthScreen';
import { ReportIncidentScreen } from './src/screens/ReportIncidentScreen';
import { api } from './src/lib/api';
import { useSession } from './src/lib/auth';
import {
  submitDriverDocuments,
  useDriverState,
} from './src/lib/driver-state';
import { configureNotifications, registerForPushNotifications } from './src/lib/push-notifications';

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center' }} edges={['top', 'right', 'bottom', 'left']}>
      {children}
    </SafeAreaView>
  );
}

function SignedIn({ session }: { session: Session }) {
  const driverId = session.user.id;
  const displayName =
    (session.user.user_metadata?.display_name as string | undefined) ?? session.user.phone ?? null;
  const state = useDriverState(session);
  const [showReport, setShowReport] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);
  const [currentLat, setCurrentLat] = useState<number>();
  const [currentLng, setCurrentLng] = useState<number>();

  // Initialize push notifications on mount
  useEffect(() => {
    configureNotifications();
    void registerForPushNotifications(driverId).catch((err) => {
      console.warn('Failed to register for push notifications:', err);
    });
  }, [driverId]);

  // Get current location for SOS/incident reporting
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        if (active) {
          setCurrentLat(pos.coords.latitude);
          setCurrentLng(pos.coords.longitude);
        }
      } catch (e) {
        console.warn('Failed to get current location:', e);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (state.loading) {
    return (
      <Centered>
        <ActivityIndicator />
      </Centered>
    );
  }

  if (showReport) {
    return (
      <ReportIncidentScreen
        onDone={() => setShowReport(false)}
        tripId={state.activeTrip?.id}
        vehicleId={state.vehicleId ?? undefined}
        locationLat={currentLat}
        locationLng={currentLng}
      />
    );
  }

  if (showDocuments) {
    return (
      <DocumentsScreen
        driverId={driverId}
        documents={state.driverDocuments}
        onBack={() => setShowDocuments(false)}
        onSubmit={async (documents) => {
          await submitDriverDocuments(driverId, documents);
          await state.refresh();
          setShowDocuments(false);
        }}
      />
    );
  }

  // Active trip takes precedence, then a pending offer, then the home/idle view.
  if (state.activeTrip) {
    return (
      <ActiveTripScreen
        trip={state.activeTrip}
        error={state.error}
        onEvent={async (event, reason) => {
          await api.tripEvent(state.activeTrip!.id, event, reason);
          await state.refresh();
        }}
        onClearError={state.clearError}
      />
    );
  }

  if (state.pendingOffer) {
    return (
      <OfferScreen
        offer={state.pendingOffer}
        onAccept={async (tripId) => {
          await api.acceptOffer(tripId);
          await state.refresh();
        }}
        onDecline={async (tripId) => {
          await api.declineOffer(tripId, 'driver declined');
          await state.refresh();
        }}
      />
    );
  }

  return (
    <HomeScreen
      driverId={driverId}
      displayName={displayName}
      online={state.online}
      grossEarningsNaira={state.grossEarningsNaira}
      completedTrips={state.completedTrips}
      completedTripsToday={state.completedTripsToday}
      hoursOnlineToday={state.hoursOnlineToday}
      driverDocuments={state.driverDocuments}
      error={state.error}
      onDocuments={() => setShowDocuments(true)}
      onGoOnline={state.goOnline}
      onGoOffline={state.goOffline}
      onReport={() => setShowReport(true)}
      onClearError={state.clearError}
    />
  );
}


export default function App() {
  const { session, loading } = useSession();

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      {loading ? (
        <Centered>
          <ActivityIndicator />
        </Centered>
      ) : !session ? (
        <PhoneAuthScreen />
      ) : (
        <SignedIn session={session} />
      )}
    </SafeAreaProvider>
  );
}
