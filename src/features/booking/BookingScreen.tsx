import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { cars as localCars } from '../../shared/cars';
import {
  Car,
  PickupInspectionRecord,
} from '../../shared/types';
import { fetchCars } from '../../shared/api';
import { colors } from '../../shared/theme';

type Props = {
  onUnlock: (car: Car) => void;
  activeCar?: Car | null;
  pickupRecord?: PickupInspectionRecord | null;
  onContinueReturn?: () => void;
};

export default function BookingScreen({
  onUnlock,
  activeCar = null,
  pickupRecord = null,
  onContinueReturn,
}: Props) {
  const [cars, setCars] = useState<Car[]>([]);
  const [source, setSource] = useState<'loading' | 'server' | 'offline'>('loading');
  const [selectedCar, setSelectedCar] = useState<number | null>(null);
  const { width } = useWindowDimensions();
  const isWideLayout = width >= 720;

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const loadCars = async () => {
      try {
        const data = await fetchCars(controller.signal);
        setCars(data);
        setSource('server');
      } catch {
        if (controller.signal.aborted) {
          setCars(localCars);
          setSource('offline');
          return;
        }

        setCars(localCars);
        setSource('offline');
      } finally {
        clearTimeout(timeoutId);
      }
    };

    loadCars();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const selected = cars.find(car => car.id === selectedCar);
  const hasActiveRental = Boolean(activeCar && pickupRecord);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="dark-content" />

      <View style={[styles.page, isWideLayout && styles.widePage]}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Text style={styles.brandIconText}>ER</Text>
            </View>
            <View>
              <Text style={styles.brandName}>Easy Ride</Text>
              <Text style={styles.brandTagline}>Premium car rental</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
          >
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.welcome}>
          <Text style={styles.welcomeLabel}>YOUR JOURNEY</Text>
          <Text style={styles.welcomeTitle}>Welcome back</Text>
          <Text style={styles.welcomeSubtitle}>Choose a car and begin your booking.</Text>
        </View>

        {hasActiveRental && activeCar && (
          <View style={styles.activeRentalCard}>
            <View style={styles.activeRentalHeader}>
              <View>
                <Text style={styles.activeRentalEyebrow}>ACTIVE RENTAL</Text>
                <Text style={styles.activeRentalTitle}>{activeCar.name}</Text>
              </View>
              <View style={styles.activeRentalBadge}>
                <View style={styles.activeRentalDot} />
                <Text style={styles.activeRentalBadgeText}>In progress</Text>
              </View>
            </View>

            <View style={styles.rentalSteps}>
              <View style={styles.rentalStep}>
                <View style={styles.rentalStepIconComplete}>
                  <Text style={styles.rentalStepIconTextComplete}>✓</Text>
                </View>
                <View style={styles.rentalStepCopy}>
                  <Text style={styles.rentalStepLabel}>Pickup Inspection</Text>
                  <Text style={styles.rentalStepStatusComplete}>Completed</Text>
                </View>
              </View>
              <View style={styles.rentalStep}>
                <View style={styles.rentalStepIconPending}>
                  <Text style={styles.rentalStepIconTextPending}>2</Text>
                </View>
                <View style={styles.rentalStepCopy}>
                  <Text style={styles.rentalStepLabel}>Return Inspection</Text>
                  <Text style={styles.rentalStepStatusPending}>Pending</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.continueReturnButton}
              onPress={onContinueReturn}
              accessibilityRole="button"
              accessibilityLabel="Continue Return Inspection"
            >
              <Text style={styles.continueReturnText}>Continue Return Inspection</Text>
              <Text style={styles.continueReturnArrow}>→</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.bookingCard}>
          <View style={styles.bookingCardHeader}>
            <View>
              <Text style={styles.bookingEyebrow}>YOUR BOOKING</Text>
              <Text style={styles.bookingTitle}>
                {hasActiveRental
                  ? 'Rental in progress'
                  : selected
                    ? 'Vehicle selected'
                    : 'No active booking'}
              </Text>
            </View>
            {hasActiveRental ? (
              <View style={styles.bookingStatusInactive}>
                <Text style={styles.bookingStatusInactiveText}>Return pending</Text>
              </View>
            ) : selected ? (
              <View style={styles.bookingStatus}>
                <View style={styles.bookingStatusDot} />
                <Text style={styles.bookingStatusText}>Selected</Text>
              </View>
            ) : (
              <View style={styles.bookingStatusInactive}>
                <Text style={styles.bookingStatusInactiveText}>Not started</Text>
              </View>
            )}
          </View>

          {selected && !hasActiveRental ? (
            <View style={styles.bookingSummary}>
              <View style={styles.bookingVehicleIcon}>
                <Text style={styles.bookingVehicleIconText}>{selected.icon}</Text>
              </View>
              <View style={styles.bookingVehicleCopy}>
                <Text style={styles.bookingVehicleName}>{selected.name}</Text>
                <Text style={styles.bookingVehicleMeta}>
                  {selected.type} · Bay {selected.bay}
                </Text>
              </View>
              <Text style={styles.bookingPrice}>{selected.price}</Text>
            </View>
          ) : (
            <Text style={styles.bookingHint}>
              {hasActiveRental
                ? 'Complete the active rental return before starting a new booking.'
                : 'Select an available vehicle below to prepare for pickup.'}
            </Text>
          )}

          {selected && !hasActiveRental && (
            <TouchableOpacity
              style={styles.unlockButton}
              onPress={() => onUnlock(selected)}
              accessibilityRole="button"
              accessibilityLabel={`Start pickup inspection for ${selected.name}`}
            >
              <Text style={styles.unlockText}>Start pickup inspection</Text>
              <Text style={styles.unlockArrow}>→</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Available cars</Text>
            <Text style={styles.sectionSubtitle}>
              {source === 'loading'
                ? 'Finding vehicles near you'
                : hasActiveRental
                  ? 'Complete your active rental first'
                  : `${cars.length} vehicles ready for pickup`}
            </Text>
          </View>
          {source !== 'loading' && (
            <View style={styles.availablePill}>
              <View style={styles.availableDot} />
              <Text style={styles.availableText}>
                {source === 'offline' ? 'Offline' : 'Available'}
              </Text>
            </View>
          )}
        </View>

        {source === 'offline' && (
          <Text style={styles.statusWarn}>Server not reachable. Showing the saved vehicle list.</Text>
        )}

        <View style={[styles.carGrid, isWideLayout && styles.carGridWide]}>
          {cars.map(car => {
            const isSelected = selectedCar === car.id;
            return (
              <TouchableOpacity
                key={car.id}
                activeOpacity={0.88}
                disabled={hasActiveRental}
                style={[
                  styles.carCard,
                  isWideLayout && styles.carCardWide,
                  isSelected && styles.selectedCarCard,
                  hasActiveRental && styles.carCardDisabled,
                ]}
                onPress={() => {
                  if (!hasActiveRental) {
                    setSelectedCar(car.id);
                  }
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected, disabled: hasActiveRental }}
                accessibilityLabel={
                  hasActiveRental
                    ? `${car.name}, unavailable while active rental is pending`
                    : `Select ${car.name}`
                }
              >
                <View style={styles.vehicleVisual}>
                  <View style={styles.availabilityBadge}>
                    <View style={styles.availableDot} />
                    <Text style={styles.availabilityText}>Available</Text>
                  </View>
                  {isSelected && (
                    <View style={styles.checkBadge}>
                      <Text style={styles.checkText}>✓</Text>
                    </View>
                  )}
                  <Text style={styles.carIcon}>{car.icon}</Text>
                  <View style={styles.visualShadow} />
                </View>

                <View style={styles.carInfo}>
                  <Text style={styles.carName}>{car.name}</Text>
                  <Text style={styles.carType}>{car.type}</Text>

                  <View style={styles.carDetailsRow}>
                    <View>
                      <Text style={styles.detailLabel}>Daily rate</Text>
                      <Text style={styles.carPrice}>{car.price}</Text>
                    </View>
                    <View style={styles.baySummary}>
                      <Text style={styles.detailLabel}>Parking bay</Text>
                      <Text style={styles.bayText}>{car.bay}</Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.selectButton,
                      isSelected && styles.selectedButton,
                      hasActiveRental && styles.selectButtonDisabled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.selectText,
                        isSelected && styles.selectedText,
                        hasActiveRental && styles.selectTextDisabled,
                      ]}
                    >
                      {hasActiveRental
                        ? 'Unavailable'
                        : isSelected
                          ? 'Selected'
                          : 'Select vehicle'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Easy Ride · Smart self-service rental</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: 20, paddingBottom: 36, alignItems: 'center' },
  page: { width: '100%', maxWidth: 920 },
  header: {
    paddingTop: 48,
    paddingBottom: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  widePage: {},
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  brandIconText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  brandName: { color: colors.ink, fontSize: 20, fontWeight: '900' },
  brandTagline: { color: colors.muted, fontSize: 11, marginTop: 2 },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: { fontSize: 20 },
  welcome: { marginBottom: 18 },
  welcomeLabel: {
    color: colors.blue,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  welcomeTitle: { color: colors.ink, fontSize: 32, fontWeight: '900', letterSpacing: -0.5 },
  welcomeSubtitle: { color: colors.muted, fontSize: 15, marginTop: 6 },
  activeRentalCard: {
    backgroundColor: '#10233F',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  activeRentalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  activeRentalEyebrow: {
    color: '#AFC1D8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  activeRentalTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
    marginTop: 5,
  },
  activeRentalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E5',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  activeRentalDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C46A12',
    marginRight: 6,
  },
  activeRentalBadgeText: { color: '#C46A12', fontSize: 10, fontWeight: '900' },
  rentalSteps: {
    flexDirection: 'row',
    marginTop: 16,
  },
  rentalStep: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rentalStepIconComplete: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#15966A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rentalStepIconTextComplete: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  rentalStepIconPending: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF4E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rentalStepIconTextPending: { color: '#C46A12', fontSize: 11, fontWeight: '900' },
  rentalStepCopy: { marginLeft: 8, flex: 1 },
  rentalStepLabel: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  rentalStepStatusComplete: { color: '#63D5A6', fontSize: 10, marginTop: 3, fontWeight: '800' },
  rentalStepStatusPending: { color: '#F2B36B', fontSize: 10, marginTop: 3, fontWeight: '800' },
  continueReturnButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#246BFD',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  continueReturnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  continueReturnArrow: { color: '#FFFFFF', fontSize: 18, marginLeft: 8 },
  bookingCard: {
    backgroundColor: colors.navy,
    borderRadius: 20,
    padding: 18,
    marginBottom: 30,
  },
  bookingCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bookingEyebrow: { color: '#AFC1D8', fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  bookingTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '900', marginTop: 5 },
  bookingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(21, 150, 106, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(99, 213, 166, 0.35)',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  bookingStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#63D5A6',
    marginRight: 6,
  },
  bookingStatusText: { color: '#63D5A6', fontSize: 10, fontWeight: '800' },
  bookingStatusInactive: {
    backgroundColor: '#263B57',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  bookingStatusInactiveText: { color: '#C4D0DF', fontSize: 10, fontWeight: '800' },
  bookingHint: { color: '#C4D0DF', fontSize: 14, marginTop: 18, lineHeight: 20 },
  bookingSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },
  bookingVehicleIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingVehicleIconText: { fontSize: 29 },
  bookingVehicleCopy: { flex: 1, marginLeft: 12 },
  bookingVehicleName: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  bookingVehicleMeta: { color: '#C4D0DF', fontSize: 12, marginTop: 4 },
  bookingPrice: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  unlockButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  unlockText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  unlockArrow: { color: '#FFFFFF', fontSize: 18, marginLeft: 9 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 14,
  },
  sectionTitle: { fontSize: 21, fontWeight: '800', color: colors.ink },
  sectionSubtitle: { color: colors.muted, fontSize: 12, marginTop: 4 },
  availablePill: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.greenSoft,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7,
  },
  availableDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green, marginRight: 6 },
  availableText: { color: colors.green, fontSize: 11, fontWeight: '800' },
  statusWarn: { color: '#D97706', fontSize: 12, marginBottom: 12 },
  carGrid: { width: '100%' },
  carGridWide: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  carCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
  },
  carCardWide: { width: '48.5%' },
  carCardDisabled: { opacity: 0.58 },
  selectedCarCard: { borderColor: colors.green, borderWidth: 2 },
  vehicleVisual: {
    height: 158, backgroundColor: '#EDF3FA', justifyContent: 'center',
    alignItems: 'center', overflow: 'hidden',
  },
  availabilityBadge: {
    position: 'absolute', left: 14, top: 14, zIndex: 2,
    flexDirection: 'row', alignItems: 'center', borderRadius: 20,
    backgroundColor: '#FFFFFF', paddingHorizontal: 9, paddingVertical: 6,
  },
  availabilityText: { color: colors.green, fontSize: 10, fontWeight: '800' },
  carIcon: { fontSize: 82, zIndex: 1 },
  visualShadow: {
    position: 'absolute', bottom: 28, width: 145, height: 12,
    borderRadius: 100, backgroundColor: '#D4DEE9',
  },
  carInfo: { padding: 16 },
  carName: { fontSize: 19, fontWeight: '900', color: colors.ink },
  carType: { color: colors.muted, marginTop: 5, fontSize: 13 },
  checkBadge: {
    position: 'absolute',
    right: 14,
    top: 14,
    width: 26, height: 26, borderRadius: 13, backgroundColor: colors.green,
    justifyContent: 'center', alignItems: 'center',
    zIndex: 3,
  },
  checkText: { color: '#FFFFFF', fontWeight: '800' },
  carDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 16,
    paddingTop: 13,
    borderTopWidth: 1,
    borderColor: '#EEF2F6',
  },
  detailLabel: { color: colors.muted, fontSize: 10, fontWeight: '700', marginBottom: 4 },
  carPrice: { color: colors.ink, fontWeight: '900', fontSize: 16 },
  baySummary: { alignItems: 'flex-end' },
  bayText: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  selectButton: {
    height: 44,
    backgroundColor: colors.blue,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  selectButtonDisabled: {
    backgroundColor: '#EDF2F7',
  },
  selectedButton: { backgroundColor: colors.greenSoft, borderWidth: 1, borderColor: colors.green },
  selectText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  selectedText: { color: colors.green },
  selectTextDisabled: { color: '#697A92' },
  footer: { alignItems: 'center', paddingVertical: 24 },
  footerText: { color: colors.muted, fontSize: 11 },
});