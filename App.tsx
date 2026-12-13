import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import {
  Car,
  PickupInspectionRecord,
  ReturnInspectionRecord,
} from './src/shared/types';
import BookingScreen from './src/features/booking/BookingScreen';
import InspectionScreen from './src/features/inspection/InspectionScreen';
import ReturnInspectionScreen from './src/features/inspection/ReturnInspectionScreen';
import ReceiptScreen from './src/features/billing/ReceiptScreen';
import LoginScreen from './src/features/auth/LoginScreen';
import {
  loadInspectionStore,
  saveInspectionStore,
} from './src/shared/inspectionStorage';
import {
  savePickupInspection,
  saveReturnInspection,
} from './src/shared/api';

type ScreenName = 'login' | 'booking' | 'inspection' | 'return' | 'receipt';

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('login');
  const [car, setCar] = useState<Car | null>(null);
  const [pickupRecord, setPickupRecord] = useState<PickupInspectionRecord | null>(null);
  const [returnRecord, setReturnRecord] = useState<ReturnInspectionRecord | null>(null);
  const [paid, setPaid] = useState(false);

  const persistActiveRental = (
    activeCar: Car | null,
    activePickup: PickupInspectionRecord | null,
    activeReturn: ReturnInspectionRecord | null,
    activePaid: boolean,
  ) => {
    saveInspectionStore({
      car: activeCar,
      pickup: activePickup,
      return: activeReturn,
      paid: activePaid,
    }).catch(error => console.warn('Unable to save active rental', error));
  };

  useEffect(() => {
    loadInspectionStore()
      .then(store => {
        setCar(store.car);
        setPickupRecord(store.pickup);
        setReturnRecord(store.return);
        setPaid(store.paid);
      })
      .catch(error => {
        console.warn('Unable to load inspection records', error);
      });
  }, []);

  if (screen === 'login') {
    return (
      <LoginScreen
        onContinue={async () => {
          try {
            const store = await loadInspectionStore();
            setCar(store.car);
            setPickupRecord(store.pickup);
            setReturnRecord(store.return);
            setPaid(store.paid);

            if (store.car && store.pickup && store.return) {
              setScreen('receipt');
            } else {
              setScreen('booking');
            }
          } catch (error) {
            console.warn('Unable to restore active rental', error);
            setCar(null);
            setPickupRecord(null);
            setReturnRecord(null);
            setPaid(false);
            setScreen('booking');
          }
        }}
      />
    );
  }

  if (screen === 'inspection' && car) {
    return (
      <InspectionScreen
        car={car}
        onDone={async (record) => {
          const savedRecord = await savePickupInspection(record)
            .catch(error => {
              Alert.alert(
                'Upload failed',
                error instanceof Error
                  ? error.message
                  : 'The pickup inspection could not be uploaded.',
              );
              throw error;
            });

          setPickupRecord(savedRecord);
          setPaid(false);
          persistActiveRental(car, savedRecord, null, false);
          setScreen('receipt');
        }}
      />
    );
  }

  if (screen === 'return' && car) {
    return (
      <ReturnInspectionScreen
        car={car}
        pickupRecord={pickupRecord}
        onDone={async (record) => {
          const savedRecord = await saveReturnInspection(record)
            .catch(error => {
              Alert.alert(
                'Upload failed',
                error instanceof Error
                  ? error.message
                  : 'The return inspection could not be uploaded.',
              );
              throw error;
            });

          setReturnRecord(savedRecord);
          persistActiveRental(car, pickupRecord, savedRecord, paid);
          setScreen('receipt');
        }}
      />
    );
  }

  if (screen === 'receipt' && car) {
    return (
      <ReceiptScreen
        car={car}
        pickupRecord={pickupRecord}
        returnRecord={returnRecord}
        paid={paid}
        onPaidChange={nextPaid => {
          setPaid(nextPaid);
          persistActiveRental(car, pickupRecord, returnRecord, nextPaid);
        }}
        onStartReturn={pickupRecord && !returnRecord
          ? () => setScreen('return')
          : undefined}
        onFinish={() => {
          if (!returnRecord) {
            setScreen('booking');
            return;
          }

          setCar(null);
          setPickupRecord(null);
          setReturnRecord(null);
          setPaid(false);
          persistActiveRental(null, null, null, false);
          setScreen('booking');
        }}
      />
    );
  }

  return (
    <BookingScreen
      activeCar={pickupRecord && !returnRecord ? car : null}
      pickupRecord={pickupRecord}
      onContinueReturn={() => setScreen('return')}
      onUnlock={(selectedCar) => {
        if (pickupRecord && !returnRecord) {
          return;
        }
        setCar(selectedCar);
        setPickupRecord(null);
        setReturnRecord(null);
        setPaid(false);
        persistActiveRental(selectedCar, null, null, false);
        setScreen('inspection');
      }}
    />
  );
}