import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Car } from '../../shared/types';

type Props = {
  car: Car;
  onFinish: () => void;
};

export default function ReceiptScreen({ car, onFinish }: Props) {
  const [paid, setPaid] = useState(false);
  const issuedAt = new Date().toLocaleString();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Receipt</Text>
      <Text style={styles.subtitle}>Issued: {issuedAt}</Text>

      <View style={styles.card}>
        <Text style={styles.carName}>
          {car.icon} {car.name}
        </Text>
        <Text style={styles.line}>Parking bay: {car.bay}</Text>
        <Text style={styles.line}>Rate: {car.price}</Text>
        <Text style={styles.line}>Security deposit: ₹5,000 (held)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Payment</Text>
        <Text style={[styles.status, paid ? styles.good : styles.warn]}>
          {paid ? 'Paid (simulated)' : 'Payment pending'}
        </Text>

        {!paid && (
          <TouchableOpacity style={styles.payButton} onPress={() => setPaid(true)}>
            <Text style={styles.buttonText}>Pay now (simulated)</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Deposit refund</Text>
        <Text style={[styles.status, paid ? styles.good : styles.warn]}>
          {paid ? 'Refund processing' : 'Refund starts after payment'}
        </Text>
      </View>

      <TouchableOpacity style={styles.finishButton} onPress={onFinish}>
        <Text style={styles.buttonText}>Back to Booking</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB', paddingHorizontal: 22 },
  title: { marginTop: 45, fontSize: 28, fontWeight: 'bold', color: '#142B4A' },
  subtitle: { color: '#77869A', marginTop: 6, marginBottom: 18 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 17, marginBottom: 14 },
  carName: { fontSize: 20, fontWeight: 'bold', color: '#142B4A', marginBottom: 8 },
  line: { fontSize: 15, color: '#142B4A', marginTop: 6 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#142B4A' },
  status: { fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  good: { color: '#15966A' },
  warn: { color: '#D97706' },
  payButton: {
    backgroundColor: '#176BCE',
    paddingVertical: 12,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 14,
  },
  finishButton: {
    backgroundColor: '#15966A',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});