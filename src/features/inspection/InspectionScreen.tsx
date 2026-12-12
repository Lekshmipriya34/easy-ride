import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Car } from '../../shared/types';

export default function InspectionScreen({ car, onDone }: { car: Car; onDone: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vehicle check: {car.name}</Text>
      <Text style={styles.text}>Front, back, left and right photos will go here.</Text>
      <TouchableOpacity style={styles.button} onPress={onDone}>
        <Text style={styles.buttonText}>Finish check</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F4F7FB' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#142B4A' },
  text: { color: '#77869A', marginTop: 10 },
  button: { backgroundColor: '#176BCE', padding: 14, borderRadius: 10, marginTop: 24, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold' },
});