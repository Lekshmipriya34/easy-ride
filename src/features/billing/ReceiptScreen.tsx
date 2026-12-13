import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import {
  Car,
  PickupInspectionRecord,
  ReturnInspectionRecord,
} from '../../shared/types';

type Props = {
  car: Car;
  onFinish: () => void;
  pickupRecord: PickupInspectionRecord | null;
  returnRecord: ReturnInspectionRecord | null;
  onStartReturn?: () => void;
  paid?: boolean;
  onPaidChange?: (paid: boolean) => void;
};

export default function ReceiptScreen({
  car,
  onFinish,
  pickupRecord,
  returnRecord,
  onStartReturn,
  paid: controlledPaid,
  onPaidChange,
}: Props) {
  const { width } = useWindowDimensions();
  const isWideLayout = width >= 720;
  const [localPaid, setLocalPaid] = useState(false);
  const paid = controlledPaid ?? localPaid;

  const markPaid = () => {
    if (controlledPaid === undefined) {
      setLocalPaid(true);
    }
    onPaidChange?.(true);
  };
  const issuedAt = new Date().toLocaleString();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.page, isWideLayout && styles.widePage]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>RENTAL CONFIRMATION</Text>
            <Text style={styles.title}>Booking Receipt</Text>
          </View>
          <View style={styles.receiptBadge}>
            <Text style={styles.receiptBadgeText}>Receipt</Text>
          </View>
        </View>
        <Text style={styles.issuedAt}>Issued {issuedAt}</Text>

        {pickupRecord && !returnRecord && (
          <View style={styles.pickupStatusCard}>
            <View style={styles.pickupStatusHeader}>
              <View style={styles.pickupStatusDot}>
                <Text style={styles.pickupStatusDotText}>✓</Text>
              </View>
              <View style={styles.pickupStatusCopy}>
                <Text style={styles.pickupStatusTitle}>Vehicle Picked Up</Text>
                <Text style={styles.pickupStatusDescription}>
                  Return Inspection must be completed when you bring the vehicle back.
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.vehicleCard}>
          <View style={styles.vehicleRow}>
            <View style={styles.vehicleIcon}>
              <Text style={styles.vehicleIconText}>{car.icon}</Text>
            </View>
            <View style={styles.vehicleCopy}>
              <Text style={styles.vehicleName}>{car.name}</Text>
              <Text style={styles.vehicleMeta}>{car.type} · Parking Bay {car.bay}</Text>
            </View>
          </View>
          <View style={styles.vehicleDetails}>
            <View style={styles.vehicleDetail}>
              <Text style={styles.detailLabel}>Daily rate</Text>
              <Text style={styles.detailValue}>{car.price}</Text>
            </View>
            <View style={styles.detailDivider} />
            <View style={styles.vehicleDetail}>
              <Text style={styles.detailLabel}>Security deposit</Text>
              <Text style={styles.detailValue}>₹5,000</Text>
            </View>
          </View>
        </View>

        <View style={[styles.statusGrid, isWideLayout && styles.statusGridWide]}>
          <View style={[styles.statusCard, isWideLayout && styles.statusCardWide]}>
            <View style={styles.statusHeader}>
              <Text style={styles.sectionTitle}>Payment</Text>
              <View style={[styles.statusBadge, paid ? styles.statusBadgeSuccess : styles.statusBadgeWarning]}>
                <Text style={[styles.statusBadgeText, paid ? styles.statusBadgeTextSuccess : styles.statusBadgeTextWarning]}>
                  {paid ? 'PAID' : 'PENDING'}
                </Text>
              </View>
            </View>
            <Text style={[styles.statusDescription, paid ? styles.statusDescriptionSuccess : styles.statusDescriptionWarning]}>
              {paid ? 'Payment completed successfully' : 'Payment is awaiting confirmation'}
            </Text>

            {!paid ? (
              <TouchableOpacity
                style={styles.payButton}
                onPress={markPaid}
                accessibilityRole="button"
              >
                <Text style={styles.primaryButtonText}>Pay now (simulated)</Text>
                <Text style={styles.buttonArrow}>→</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.completedAction}>
                <Text style={styles.completedActionIcon}>✓</Text>
                <Text style={styles.completedActionText}>Simulated payment confirmed</Text>
              </View>
            )}
          </View>

          <View style={[styles.statusCard, isWideLayout && styles.statusCardWide]}>
            <View style={styles.statusHeader}>
              <Text style={styles.sectionTitle}>Deposit refund</Text>
              <View style={[styles.statusBadge, paid ? styles.statusBadgeSuccess : styles.statusBadgeWarning]}>
                <Text style={[styles.statusBadgeText, paid ? styles.statusBadgeTextSuccess : styles.statusBadgeTextWarning]}>
                  {paid ? 'PROCESSING' : 'ON HOLD'}
                </Text>
              </View>
            </View>
            <Text style={[styles.statusDescription, paid ? styles.statusDescriptionSuccess : styles.statusDescriptionWarning]}>
              {paid ? 'Refund processing' : 'Refund starts after payment'}
            </Text>
            <View style={[styles.refundTrack, paid && styles.refundTrackActive]}>
              <View style={[styles.refundProgress, paid && styles.refundProgressActive]} />
            </View>
          </View>
        </View>

        {(pickupRecord || returnRecord) && (
          <View style={styles.inspectionCard}>
            <View style={styles.inspectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>VEHICLE RECORD</Text>
                <Text style={styles.sectionTitle}>Inspection Summary</Text>
              </View>
              {returnRecord && (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedBadgeText}>Complete</Text>
                </View>
              )}
            </View>

            {pickupRecord && (
              <View style={styles.inspectionStage}>
                <View style={styles.stageHeader}>
                  <View style={styles.stageTitleRow}>
                    <View style={styles.stageDot}>
                      <Text style={styles.stageDotText}>✓</Text>
                    </View>
                    <Text style={styles.stageTitle}>Pickup inspection</Text>
                  </View>
                  <Text style={styles.stageCount}>{pickupRecord.photos.length} photos</Text>
                </View>
                <Text style={styles.timestamp}>
                  {new Date(pickupRecord.completedAt).toLocaleString()}
                </Text>
                <View style={styles.metricGrid}>
                  {pickupRecord.fuelLevel !== undefined && (
                    <View style={styles.metric}>
                      <Text style={styles.metricLabel}>Fuel level</Text>
                      <Text style={styles.metricValue}>{pickupRecord.fuelLevel}%</Text>
                    </View>
                  )}
                  {pickupRecord.odometerReading !== undefined && (
                    <View style={styles.metric}>
                      <Text style={styles.metricLabel}>Odometer</Text>
                      <Text style={styles.metricValue}>{pickupRecord.odometerReading} km</Text>
                    </View>
                  )}
                </View>
              </View>
            )}

            {returnRecord && (
              <View style={[styles.inspectionStage, styles.inspectionStageLast]}>
                <View style={styles.stageHeader}>
                  <View style={styles.stageTitleRow}>
                    <View style={styles.stageDot}>
                      <Text style={styles.stageDotText}>✓</Text>
                    </View>
                    <Text style={styles.stageTitle}>Return inspection</Text>
                  </View>
                  <Text style={styles.stageCount}>{returnRecord.photos.length} photos</Text>
                </View>
                <Text style={styles.timestamp}>
                  {new Date(returnRecord.completedAt).toLocaleString()}
                </Text>
                <View style={styles.metricGrid}>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Fuel level</Text>
                    <Text style={styles.metricValue}>{returnRecord.fuelLevel}%</Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Odometer</Text>
                    <Text style={styles.metricValue}>{returnRecord.odometerReading} km</Text>
                  </View>
                </View>
                {pickupRecord?.fuelLevel !== undefined && (
                  <View style={styles.calculationRow}>
                    <Text style={styles.calculationLabel}>Fuel difference</Text>
                    <Text style={styles.calculationValue}>
                      {returnRecord.fuelLevel - pickupRecord.fuelLevel > 0 ? '+' : ''}
                      {returnRecord.fuelLevel - pickupRecord.fuelLevel} percentage points
                    </Text>
                  </View>
                )}
                {pickupRecord?.odometerReading !== undefined && (
                  <View style={styles.calculationRow}>
                    <Text style={styles.calculationLabel}>Distance travelled</Text>
                    <Text style={styles.calculationValue}>
                      {returnRecord.odometerReading - pickupRecord.odometerReading} km
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        <View style={styles.actions}>
          {onStartReturn && (
            <TouchableOpacity
              style={styles.returnButton}
              onPress={onStartReturn}
              accessibilityRole="button"
            >
              <Text style={styles.returnButtonText}>Start Return Inspection</Text>
              <Text style={styles.returnButtonArrow}>→</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.finishButton}
            onPress={onFinish}
            accessibilityRole="button"
          >
            <Text style={styles.finishButtonText}>Back to Booking</Text>
          </TouchableOpacity>
        </View>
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
    paddingBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: { color: '#246BFD', fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 5, fontSize: 29, fontWeight: '900', color: '#10233F' },
  receiptBadge: {
    backgroundColor: '#EEF4FF',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  receiptBadgeText: { color: '#246BFD', fontSize: 11, fontWeight: '800' },
  issuedAt: { color: '#697A92', fontSize: 12, marginBottom: 18 },
  pickupStatusCard: {
    backgroundColor: '#EAF8F1',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#A9DFC8',
  },
  pickupStatusHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  pickupStatusDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#15966A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickupStatusDotText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  pickupStatusCopy: { flex: 1, marginLeft: 10 },
  pickupStatusTitle: { color: '#10233F', fontSize: 15, fontWeight: '900' },
  pickupStatusDescription: {
    color: '#4E7164',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  vehicleCard: {
    backgroundColor: '#10233F',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  vehicleRow: { flexDirection: 'row', alignItems: 'center' },
  vehicleIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleIconText: { fontSize: 31 },
  vehicleCopy: { marginLeft: 12, flex: 1 },
  vehicleName: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  vehicleMeta: { color: '#AEC0D6', fontSize: 11, marginTop: 4 },
  vehicleDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#314762',
  },
  vehicleDetail: { flex: 1 },
  detailLabel: { color: '#AEC0D6', fontSize: 10, fontWeight: '700' },
  detailValue: { color: '#FFFFFF', fontSize: 15, fontWeight: '900', marginTop: 4 },
  detailDivider: { width: 1, height: 38, backgroundColor: '#314762', marginHorizontal: 14 },
  statusGrid: { width: '100%' },
  statusGridWide: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#DFE6EF',
  },
  statusCardWide: { width: '48.5%' },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sectionEyebrow: {
    color: '#246BFD',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#10233F' },
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  statusBadgeSuccess: { backgroundColor: '#EAF8F1' },
  statusBadgeWarning: { backgroundColor: '#FFF4E5' },
  statusBadgeText: { fontSize: 9, fontWeight: '900' },
  statusBadgeTextSuccess: { color: '#15966A' },
  statusBadgeTextWarning: { color: '#C46A12' },
  statusDescription: { fontSize: 13, marginTop: 12, fontWeight: '700' },
  statusDescriptionSuccess: { color: '#15966A' },
  statusDescriptionWarning: { color: '#C46A12' },
  payButton: {
    backgroundColor: '#246BFD',
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 14,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  buttonArrow: { color: '#FFFFFF', fontSize: 17, marginLeft: 8 },
  completedAction: {
    height: 48,
    borderRadius: 10,
    backgroundColor: '#EAF8F1',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 14,
  },
  completedActionIcon: { color: '#15966A', fontSize: 14, fontWeight: '900', marginRight: 7 },
  completedActionText: { color: '#15966A', fontSize: 12, fontWeight: '800' },
  refundTrack: {
    height: 5,
    backgroundColor: '#EDF2F7',
    borderRadius: 4,
    marginTop: 14,
    overflow: 'hidden',
  },
  refundTrackActive: { backgroundColor: '#DDEAE4' },
  refundProgress: { width: '18%', height: 5, backgroundColor: '#C46A12', borderRadius: 4 },
  refundProgressActive: { width: '55%', backgroundColor: '#15966A' },
  inspectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#DFE6EF',
  },
  inspectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  completedBadge: {
    backgroundColor: '#EAF8F1',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  completedBadgeText: { color: '#15966A', fontSize: 9, fontWeight: '900' },
  inspectionStage: {
    marginTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  inspectionStageLast: { borderBottomWidth: 0, paddingBottom: 0 },
  stageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stageTitleRow: { flexDirection: 'row', alignItems: 'center' },
  stageDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EAF8F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  stageDotText: { color: '#15966A', fontSize: 11, fontWeight: '900' },
  stageTitle: { color: '#10233F', fontSize: 14, fontWeight: '900' },
  stageCount: { color: '#697A92', fontSize: 10, fontWeight: '800' },
  timestamp: { color: '#697A92', fontSize: 10, marginTop: 7, marginLeft: 30 },
  metricGrid: { flexDirection: 'row', marginTop: 12 },
  metric: { flex: 1 },
  metricLabel: { color: '#697A92', fontSize: 10, fontWeight: '700' },
  metricValue: { color: '#10233F', fontSize: 16, fontWeight: '900', marginTop: 4 },
  calculationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  calculationLabel: { color: '#697A92', fontSize: 11, fontWeight: '700' },
  calculationValue: { color: '#10233F', fontSize: 12, fontWeight: '900' },
  actions: { width: '100%' },
  returnButton: {
    backgroundColor: '#246BFD',
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  returnButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  returnButtonArrow: { color: '#FFFFFF', fontSize: 18, marginLeft: 10 },
  finishButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#15966A',
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  finishButtonText: { color: '#15966A', fontSize: 15, fontWeight: '900' },
});