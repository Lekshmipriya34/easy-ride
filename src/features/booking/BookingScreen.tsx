import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { cars } from '../../shared/cars';
import { Car } from '../../shared/types';

export default function BookingScreen({ onUnlock }: { onUnlock: (car: Car) => void }) {
  const [selectedCar, setSelectedCar] = useState<number | null>(null);

  const selected = cars.find(car => car.id === selectedCar);

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>🚘 Easy Ride</Text>
          <Text style={styles.tagline}>Your Ride. Your Way.</Text>
        </View>
        <Text style={styles.profile}>👤</Text>
      </View>

      <View style={styles.welcome}>
        <Text style={styles.welcomeTitle}>Welcome back!</Text>
        <Text style={styles.subtitle}>Your next journey starts here.</Text>
      </View>

      <View style={styles.bookingCard}>
        <Text style={styles.cardTitle}>Your Booking</Text>

        {selected ? (
          <>
            <Text style={styles.bookingText}>{selected.name}</Text>
            <Text style={styles.bookingHint}>Parking Bay: {selected.bay}</Text>
            <TouchableOpacity
              style={styles.unlockButton}
              onPress={() => onUnlock(selected)}
            >
              <Text style={styles.unlockText}>🔓 Unlock car</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.bookingText}>No active bookings yet.</Text>
            <Text style={styles.bookingHint}>Choose a car below to get started.</Text>
          </>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Available Cars</Text>
        <Text style={styles.available}>● Available now</Text>
      </View>

      {cars.map(car => (
        <View key={car.id} style={styles.carCard}>
          <Text style={styles.carIcon}>{car.icon}</Text>

          <View style={styles.carInfo}>
            <Text style={styles.carName}>{car.name}</Text>
            <Text style={styles.carType}>{car.type}</Text>
            <Text style={styles.carPrice}>{car.price}</Text>
            <Text style={styles.bayText}>Bay: {car.bay}</Text>
          </View>

          <TouchableOpacity
            style={[
              styles.selectButton,
              selectedCar === car.id && styles.selectedButton,
            ]}
            onPress={() => setSelectedCar(car.id)}
          >
            <Text style={styles.selectText}>
              {selectedCar === car.id ? 'Selected' : 'Select'}
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.footer}>
        <Text style={styles.footerText}>Easy Ride · Smart Self-Service Car Rental</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB', paddingHorizontal: 22 },
  header: {
    marginTop: 45,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: { fontSize: 25, fontWeight: 'bold', color: '#142B4A' },
  tagline: { color: '#77869A', marginTop: 4 },
  profile: {
    fontSize: 27,
    backgroundColor: '#E5ECF5',
    padding: 10,
    borderRadius: 30,
  },
  welcome: { marginTop: 40, marginBottom: 22 },
  welcomeTitle: { fontSize: 30, fontWeight: 'bold', color: '#142B4A' },
  subtitle: { color: '#77869A', marginTop: 7, fontSize: 15 },
  bookingCard: {
    backgroundColor: '#142B4A',
    padding: 23,
    borderRadius: 18,
    marginBottom: 30,
  },
  cardTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: 'bold' },
  bookingText: { color: '#FFFFFF', marginTop: 18, fontSize: 16 },
  bookingHint: { color: '#B8C7D9', marginTop: 6 },
  unlockButton: {
    backgroundColor: '#15966A',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  unlockText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: { fontSize: 21, fontWeight: 'bold', color: '#142B4A' },
  available: { color: '#15966A', fontSize: 12 },
  carCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  carIcon: { fontSize: 37, marginRight: 14 },
  carInfo: { flex: 1 },
  carName: { fontSize: 16, fontWeight: 'bold', color: '#142B4A' },
  carType: { color: '#77869A', marginTop: 4, fontSize: 12 },
  carPrice: { color: '#15966A', fontWeight: 'bold', marginTop: 7 },
  bayText: { color: '#77869A', marginTop: 4, fontSize: 12 },
  selectButton: {
    backgroundColor: '#176BCE',
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 9,
  },
  selectedButton: { backgroundColor: '#15966A' },
  selectText: { color: '#FFFFFF', fontWeight: 'bold' },
  footer: { paddingVertical: 30, alignItems: 'center' },
  footerText: { color: '#8895A5', fontSize: 12 },
});