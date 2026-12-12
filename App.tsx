import React, { useState } from 'react';
import { Car } from './src/shared/types';
import BookingScreen from './src/features/booking/BookingScreen';
import InspectionScreen from './src/features/inspection/InspectionScreen';
import ReceiptScreen from './src/features/billing/ReceiptScreen';

type ScreenName = 'booking' | 'inspection' | 'receipt';

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('booking');
  const [car, setCar] = useState<Car | null>(null);

  if (screen === 'inspection' && car) {
    return <InspectionScreen car={car} onDone={() => setScreen('receipt')} />;
  }

  if (screen === 'receipt' && car) {
    return (
      <ReceiptScreen
        car={car}
        onFinish={() => {
          setCar(null);
          setScreen('booking');
        }}
      />
    );
  }

  return (
    <BookingScreen
      onUnlock={(selectedCar) => {
        setCar(selectedCar);
        setScreen('inspection');
      }}
    />
  );
}