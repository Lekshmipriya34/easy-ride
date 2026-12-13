import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Car,
  InspectionPhoto,
  PickupInspectionRecord,
  ReturnInspectionRecord,
} from '../../shared/types';

type Props = {
  car: Car;
  pickupRecord: PickupInspectionRecord | null;
  onDone: (record: ReturnInspectionRecord) => Promise<void>;
};

const SIDES = ['Front', 'Back', 'Left', 'Right'] as const;

export default function ReturnInspectionScreen({
  car,
  pickupRecord,
  onDone,
}: Props) {
  const { width } = useWindowDimensions();
  const isWideLayout = width >= 720;
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [photoTimestamps, setPhotoTimestamps] = useState<Record<string, string>>({});
  const [fuelLevel, setFuelLevel] = useState('');
  const [odometerReading, setOdometerReading] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const takePhoto = async (side: string) => {
    let result;

    if (Platform.OS === 'web') {
      result = await ImagePicker.launchImageLibraryAsync({ quality: 0.5 });
    } else {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Camera permission is needed to take photos.');
        return;
      }
      result = await ImagePicker.launchCameraAsync({ quality: 0.5 });
    }

    if (!result.canceled && result.assets[0]?.uri) {
      setPhotos(previous => ({ ...previous, [side]: result.assets[0].uri }));
      setPhotoTimestamps(previous => ({
        ...previous,
        [side]: new Date().toISOString(),
      }));
    }
  };

  const count = Object.keys(photos).length;
  const fuel = Number(fuelLevel);
  const odometer = Number(odometerReading);
  const pickupFuel = pickupRecord?.fuelLevel;
  const pickupOdometer = pickupRecord?.odometerReading;
  const hasPickupFuel =
    typeof pickupFuel === 'number' && Number.isFinite(pickupFuel);
  const hasPickupOdometer =
    typeof pickupOdometer === 'number' && Number.isFinite(pickupOdometer);
  const hasValidFuel = fuelLevel !== '' && Number.isFinite(fuel) && fuel >= 0 && fuel <= 100;
  const hasValidOdometer =
    odometerReading !== '' &&
    Number.isFinite(odometer) &&
    odometer >= 0 &&
    (!hasPickupOdometer || odometer >= pickupOdometer);
  const fuelDifference = hasPickupFuel ? fuel - pickupFuel : null;
  const distanceTravelled = hasPickupOdometer ? odometer - pickupOdometer : null;
  const allDone =
    count === SIDES.length && hasValidFuel && hasValidOdometer;
  const completedSteps =
    count + (hasValidFuel ? 1 : 0) + (hasValidOdometer ? 1 : 0);
  const progressPercent = `${(completedSteps / 6) * 100}%`;

  const completeInspection = async () => {
    if (!allDone || isSubmitting) {
      return;
    }

    const inspectionPhotos: InspectionPhoto[] = SIDES.map(side => ({
      vehicleId: car.id,
      phase: 'return',
      side,
      uri: photos[side],
      capturedAt: photoTimestamps[side],
    }));

    setIsSubmitting(true);
    try {
      await onDone({
        carId: car.id,
        carName: car.name,
        parkingBay: car.bay,
        photos: inspectionPhotos,
        fuelLevel: fuel,
        odometerReading: odometer,
        completedAt: new Date().toISOString(),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={[styles.page, isWideLayout && styles.widePage]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>VEHICLE HANDOVER</Text>
            <Text style={styles.title}>Return Inspection</Text>
          </View>
          <View style={styles.stepBadge}>
            <View style={styles.stepDot} />
            <Text style={styles.stepText}>Step 2 of 2</Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.vehicleRow}>
            <View style={styles.vehicleIcon}>
              <Text style={styles.iconText}>{car.icon}</Text>
            </View>
            <View style={styles.vehicleCopy}>
              <Text style={styles.vehicleName}>{car.name}</Text>
              <Text style={styles.vehicleMeta}>{car.type} · Parking Bay {car.bay}</Text>
            </View>
            <View style={styles.progressCount}>
              <Text style={styles.progressCountValue}>{completedSteps}</Text>
              <Text style={styles.progressCountLabel}>of 6</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: progressPercent }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressText}>
              {count} photos · {hasValidFuel ? 'Fuel recorded' : 'Fuel pending'} · {hasValidOdometer ? 'Odometer recorded' : 'Odometer pending'}
            </Text>
            <Text style={[styles.progressStatus, allDone && styles.progressReady]}>
              {allDone ? 'Ready to complete' : 'In progress'}
            </Text>
          </View>
        </View>

        {pickupRecord && (
          <View style={styles.comparisonCard}>
            <View style={styles.comparisonHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>PICKUP RECORD</Text>
                <Text style={styles.sectionTitle}>Vehicle comparison</Text>
              </View>
              <View style={styles.completeBadge}>
                <Text style={styles.completeText}>Recorded</Text>
              </View>
            </View>
            <View style={[styles.comparisonGrid, isWideLayout && styles.comparisonGridWide]}>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Fuel at pickup</Text>
                <Text style={styles.metricValue}>
                  {hasPickupFuel ? `${pickupFuel}%` : 'Not recorded'}
                </Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Odometer at pickup</Text>
                <Text style={styles.metricValue}>
                  {hasPickupOdometer ? `${pickupOdometer} km` : 'Not recorded'}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>AFTER YOUR DRIVE</Text>
            <Text style={styles.sectionTitle}>Return readings</Text>
          </View>
        </View>
        <View style={[styles.inputGrid, isWideLayout && styles.inputGridWide]}>
          <View style={styles.inputCard}>
            <View style={styles.inputHeader}>
              <View>
                <Text style={styles.label}>Fuel level</Text>
                <Text style={styles.inputHint}>Tank capacity</Text>
              </View>
              <View style={[styles.inputStatus, hasValidFuel && styles.inputStatusComplete]}>
                <Text style={[styles.inputStatusText, hasValidFuel && styles.inputStatusTextComplete]}>
                  {hasValidFuel ? '✓' : 'Required'}
                </Text>
              </View>
            </View>
            <View style={[styles.inputWrap, fuelLevel !== '' && !hasValidFuel && styles.inputWrapError]}>
              <TextInput
                style={styles.input}
                value={fuelLevel}
                onChangeText={setFuelLevel}
                keyboardType="numeric"
                placeholder="70"
                placeholderTextColor="#A8B3C2"
                accessibilityLabel="Fuel level percentage"
              />
              <Text style={styles.inputUnit}>%</Text>
            </View>
            {fuelLevel !== '' && !hasValidFuel && (
              <Text style={styles.validationError}>Enter a fuel level from 0 to 100.</Text>
            )}
          </View>

          <View style={styles.inputCard}>
            <View style={styles.inputHeader}>
              <View>
                <Text style={styles.label}>Odometer</Text>
                <Text style={styles.inputHint}>Current mileage</Text>
              </View>
              <View style={[styles.inputStatus, hasValidOdometer && styles.inputStatusComplete]}>
                <Text style={[styles.inputStatusText, hasValidOdometer && styles.inputStatusTextComplete]}>
                  {hasValidOdometer ? '✓' : 'Required'}
                </Text>
              </View>
            </View>
            <View style={[styles.inputWrap, odometerReading !== '' && !hasValidOdometer && styles.inputWrapError]}>
              <TextInput
                style={styles.input}
                value={odometerReading}
                onChangeText={setOdometerReading}
                keyboardType="numeric"
                placeholder="12120"
                placeholderTextColor="#A8B3C2"
                accessibilityLabel="Odometer reading"
              />
              <Text style={styles.inputUnit}>km</Text>
            </View>
            {odometerReading !== '' && !hasValidOdometer && (
              <Text style={styles.validationError}>
                {hasPickupOdometer
                  ? `Odometer must be at least ${pickupOdometer} km.`
                  : 'Enter a valid non-negative odometer reading.'}
              </Text>
            )}
          </View>
        </View>

        {fuelLevel !== '' && odometerReading !== '' && hasValidFuel && hasValidOdometer && (
          <View style={styles.summaryCard}>
            <Text style={styles.sectionTitle}>Trip summary</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryMetric}>
                <Text style={styles.summaryLabel}>Distance travelled</Text>
                <Text style={styles.summaryValue}>
                  {distanceTravelled === null ? '—' : `${distanceTravelled} km`}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryMetric}>
                <Text style={styles.summaryLabel}>Fuel change</Text>
                <Text style={styles.summaryValue}>
                  {fuelDifference === null ? '—' : `${fuelDifference > 0 ? '+' : ''}${fuelDifference}%`}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.photoSectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>VEHICLE CONDITION</Text>
            <Text style={styles.sectionTitle}>Exterior photos</Text>
          </View>
          <View style={[styles.photoCount, count === SIDES.length && styles.photoCountComplete]}>
            <Text style={[styles.photoCountText, count === SIDES.length && styles.photoCountTextComplete]}>
              {count}/{SIDES.length} captured
            </Text>
          </View>
        </View>
        <View style={styles.photoGrid}>
          {SIDES.map(side => (
            <View key={side} style={[styles.card, isWideLayout && styles.cardWide]}>
              <View style={styles.photoHeader}>
                <View style={styles.photoTitleRow}>
                  <Text style={styles.side}>{side}</Text>
                  {photos[side] && (
                    <View style={styles.doneDot}>
                      <Text style={styles.doneDotText}>✓</Text>
                    </View>
                  )}
                </View>
              </View>
              {photos[side] ? (
                <Image
                  source={{ uri: photos[side] }}
                  style={[styles.photo, isWideLayout && styles.photoWide]}
                />
              ) : (
                <View style={[styles.placeholder, isWideLayout && styles.placeholderWide]}>
                  <View style={styles.cameraCircle}>
                    <Text style={styles.cameraGlyph}>◉</Text>
                  </View>
                  <Text style={styles.placeholderText}>No photo captured</Text>
                </View>
              )}
              {photoTimestamps[side] && (
                <Text style={styles.timestamp}>
                  Captured {new Date(photoTimestamps[side]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              )}
              <TouchableOpacity
                style={[styles.photoButton, photos[side] && styles.photoButtonCaptured]}
                onPress={() => takePhoto(side)}
                accessibilityRole="button"
              >
                <Text style={[styles.photoButtonText, photos[side] && styles.photoButtonTextCaptured]}>
                  {photos[side] ? 'Retake photo' : 'Capture photo'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.doneButton, (!allDone || isSubmitting) && styles.doneDisabled]}
          onPress={completeInspection}
          disabled={!allDone || isSubmitting}
          accessibilityRole="button"
          accessibilityState={{ disabled: !allDone || isSubmitting }}
        >
          <Text style={styles.doneText}>
            {isSubmitting
              ? 'Uploading photos...'
              : allDone
                ? 'Complete return inspection'
                : 'Complete readings and photos'}
          </Text>
          {!isSubmitting && <Text style={styles.doneArrow}>→</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB' },
  content: { paddingHorizontal: 20, paddingBottom: 36, alignItems: 'center' },
  page: { width: '100%', maxWidth: 920 },
  widePage: {},
  header: {
    paddingTop: 48,
    paddingBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: { color: '#246BFD', fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 5, fontSize: 29, fontWeight: '900', color: '#10233F' },
  stepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF4FF',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  stepDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#246BFD', marginRight: 6 },
  stepText: { color: '#246BFD', fontSize: 11, fontWeight: '800' },
  progressCard: {
    backgroundColor: '#10233F',
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
  },
  vehicleRow: { flexDirection: 'row', alignItems: 'center' },
  vehicleIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: { fontSize: 30 },
  vehicleCopy: { marginLeft: 12, flex: 1 },
  vehicleName: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  vehicleMeta: { color: '#AEC0D6', fontSize: 11, marginTop: 4 },
  progressCount: { alignItems: 'flex-end' },
  progressCountValue: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  progressCountLabel: { color: '#AEC0D6', fontSize: 10, marginTop: 1 },
  progressTrack: {
    height: 5,
    backgroundColor: '#314762',
    borderRadius: 4,
    marginTop: 16,
    overflow: 'hidden',
  },
  progressFill: { height: 5, backgroundColor: '#65A1FF', borderRadius: 4 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  progressText: { color: '#AEC0D6', fontSize: 10, flex: 1, marginRight: 8 },
  progressStatus: { color: '#AEC0D6', fontSize: 10, fontWeight: '800' },
  progressReady: { color: '#63D5A6' },
  comparisonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#DFE6EF',
  },
  comparisonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  completeBadge: {
    backgroundColor: '#EAF8F1',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  completeText: { color: '#15966A', fontSize: 9, fontWeight: '900' },
  comparisonGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  comparisonGridWide: { justifyContent: 'space-between' },
  metric: { flex: 1 },
  metricDivider: { width: 1, height: 42, backgroundColor: '#E7EDF4', marginHorizontal: 14 },
  metricLabel: { color: '#697A92', fontSize: 10, fontWeight: '700' },
  metricValue: { color: '#10233F', fontSize: 17, fontWeight: '900', marginTop: 5 },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionEyebrow: {
    color: '#246BFD',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#10233F' },
  inputGrid: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  inputGridWide: { justifyContent: 'space-between' },
  inputCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DFE6EF',
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  label: { color: '#10233F', fontSize: 13, fontWeight: '900' },
  inputHint: { color: '#697A92', fontSize: 10, marginTop: 3 },
  inputStatus: {
    backgroundColor: '#FFF4E5',
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  inputStatusComplete: { backgroundColor: '#EAF8F1' },
  inputStatusText: { color: '#C46A12', fontSize: 9, fontWeight: '900' },
  inputStatusTextComplete: { color: '#15966A' },
  inputWrap: { flexDirection: 'row', alignItems: 'center' },
  inputWrapError: { borderWidth: 1, borderColor: '#B42318', borderRadius: 11 },
  input: {
    flex: 1,
    backgroundColor: '#F4F7FB',
    borderColor: '#DFE6EF',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: '#10233F',
    fontWeight: '500',
  },
  inputUnit: {
    position: 'absolute',
    right: 10,
    color: '#697A92',
    fontSize: 11,
    fontWeight: '800',
  },
  validationError: { color: '#B42318', fontSize: 10, marginTop: 7, lineHeight: 14 },
  summaryCard: {
    backgroundColor: '#EEF4FF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#D7E4FB',
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  summaryMetric: { flex: 1 },
  summaryDivider: { width: 1, height: 42, backgroundColor: '#C9D7EC', marginHorizontal: 14 },
  summaryLabel: { color: '#697A92', fontSize: 10, fontWeight: '700' },
  summaryValue: { color: '#10233F', fontSize: 17, fontWeight: '900', marginTop: 5 },
  photoSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  photoCount: {
    backgroundColor: '#EDF3FA',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  photoCountComplete: { backgroundColor: '#EAF8F1' },
  photoCountText: { color: '#697A92', fontSize: 10, fontWeight: '900' },
  photoCountTextComplete: { color: '#15966A' },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DFE6EF',
  },
  cardWide: { width: '48.5%' },
  photoHeader: { marginBottom: 8 },
  photoTitleRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  side: { fontSize: 13, fontWeight: '900', color: '#10233F' },
  doneDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#EAF8F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  doneDotText: { color: '#15966A', fontSize: 11, fontWeight: '900' },
  photo: { width: '100%', height: 155, borderRadius: 10 },
  photoWide: { height: 210 },
  placeholder: {
    height: 155,
    borderRadius: 10,
    backgroundColor: '#EDF3FA',
    justifyContent: 'center',
    alignItems: 'center',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#CBD7E5',
  },
  placeholderWide: { height: 210 },
  cameraCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 7,
  },
  cameraGlyph: { color: '#246BFD', fontSize: 21 },
  placeholderText: { color: '#697A92', fontSize: 10, fontWeight: '800' },
  timestamp: { color: '#697A92', fontSize: 9, marginTop: 6 },
  photoButton: {
    backgroundColor: '#EEF4FF',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 7,
  },
  photoButtonCaptured: {
    backgroundColor: '#EAF8F1',
    borderWidth: 1,
    borderColor: '#15966A',
  },
  photoButtonText: { color: '#246BFD', fontWeight: '900', fontSize: 11 },
  photoButtonTextCaptured: { color: '#15966A' },
  doneButton: {
    backgroundColor: '#15966A',
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  doneDisabled: { backgroundColor: '#B8C7D9' },
  doneText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },
  doneArrow: { color: '#FFFFFF', fontSize: 18, marginLeft: 10 },
});
