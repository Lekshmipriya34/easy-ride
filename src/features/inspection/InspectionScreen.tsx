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
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Car } from '../../shared/types';

type Props = {
  car: Car;
  onDone: () => void;
};

const SIDES = ['Front', 'Back', 'Left', 'Right'];

export default function InspectionScreen({ car, onDone }: Props) {
  const [photos, setPhotos] = useState<Record<string, string>>({});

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

    if (!result.canceled) {
      setPhotos({ ...photos, [side]: result.assets[0].uri });
    }
  };

  const count = Object.keys(photos).length;
  const allDone = count === SIDES.length;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Pickup Inspection</Text>
      <Text style={styles.subtitle}>
        {car.icon} {car.name} · Bay {car.bay}
      </Text>
      <Text style={styles.progress}>
        {count} of {SIDES.length} photos added
      </Text>

      {SIDES.map(side => (
        <View key={side} style={styles.card}>
          <Text style={styles.side}>{side}</Text>

          {photos[side] ? (
            <Image source={{ uri: photos[side] }} style={styles.photo} />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>No photo yet</Text>
            </View>
          )}

          <TouchableOpacity style={styles.photoButton} onPress={() => takePhoto(side)}>
            <Text style={styles.photoButtonText}>
              {photos[side] ? 'Retake photo' : 'Add photo'}
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity
        style={[styles.doneButton, !allDone && styles.doneDisabled]}
        onPress={onDone}
        disabled={!allDone}
      >
        <Text style={styles.doneText}>Continue to Receipt</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB', paddingHorizontal: 22 },
  title: { marginTop: 45, fontSize: 28, fontWeight: 'bold', color: '#142B4A' },
  subtitle: { color: '#77869A', marginTop: 6, fontSize: 15 },
  progress: { color: '#15966A', fontWeight: 'bold', marginTop: 14, marginBottom: 18 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 17, marginBottom: 14 },
  side: { fontSize: 17, fontWeight: 'bold', color: '#142B4A', marginBottom: 10 },
  photo: { width: '100%', height: 180, borderRadius: 10 },
  placeholder: {
    height: 180,
    borderRadius: 10,
    backgroundColor: '#E5ECF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: { color: '#77869A' },
  photoButton: {
    backgroundColor: '#176BCE',
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 12,
  },
  photoButtonText: { color: '#FFFFFF', fontWeight: 'bold' },
  doneButton: {
    backgroundColor: '#15966A',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  doneDisabled: { backgroundColor: '#B8C7D9' },
  doneText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});