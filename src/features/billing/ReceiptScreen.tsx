import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Car } from '../../shared/types';

type Props = {
  car: Car;
  onFinish: () => void;
};

export default function ReceiptScreen({ car, onFinish }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Receipt</Text>
      <Text style={styles.text}>
        {car.icon} {car.name}
      </Text>
      <Text style={styles.text}>Bay: {car.bay}</Text>
      <Text style={styles.text}>Price: ₹{car.price} per day</Text>
      <Text style={styles.text}>Deposit refund: Pending</Text>

      <TouchableOpacity style={styles.button} onPress={onFinish}>
        <Text style={styles.buttonText}>Back to Booking</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  text: { fontSize: 18, marginBottom: 10 },
  button: {
    backgroundColor: '#1e88e5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 20,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
