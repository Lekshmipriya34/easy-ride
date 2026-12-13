import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Car,
  PickupInspectionRecord,
  ReturnInspectionRecord,
} from './types';

const INSPECTION_STORAGE_KEY = 'easy-ride.inspection-records';

export type InspectionStore = {
  car: Car | null;
  pickup: PickupInspectionRecord | null;
  return: ReturnInspectionRecord | null;
  paid: boolean;
};

function isCar(value: unknown): value is Car {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const car = value as Record<string, unknown>;
  return (
    typeof car.id === 'number' &&
    typeof car.name === 'string' &&
    typeof car.type === 'string' &&
    typeof car.price === 'string' &&
    typeof car.icon === 'string' &&
    typeof car.bay === 'string'
  );
}

function isPickupRecord(value: unknown): value is PickupInspectionRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.carId === 'number' &&
    typeof record.carName === 'string' &&
    typeof record.parkingBay === 'string' &&
    Array.isArray(record.photos) &&
    typeof record.completedAt === 'string'
  );
}

function isReturnRecord(value: unknown): value is ReturnInspectionRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.carId === 'number' &&
    typeof record.carName === 'string' &&
    typeof record.parkingBay === 'string' &&
    Array.isArray(record.photos) &&
    typeof record.fuelLevel === 'number' &&
    typeof record.odometerReading === 'number' &&
    typeof record.completedAt === 'string'
  );
}

export async function loadInspectionStore(): Promise<InspectionStore> {
  const value = await AsyncStorage.getItem(INSPECTION_STORAGE_KEY);

  if (!value) {
    return { car: null, pickup: null, return: null, paid: false };
  }

  try {
    const parsed = JSON.parse(value) as Partial<InspectionStore>;
    const car = isCar(parsed.car) ? parsed.car : null;
    const pickup = isPickupRecord(parsed.pickup) ? parsed.pickup : null;
    const returnRecord = isReturnRecord(parsed.return) ? parsed.return : null;
    const paid = typeof parsed.paid === 'boolean' ? parsed.paid : false;

    if (!car || !pickup) {
      return { car: null, pickup: null, return: null, paid: false };
    }

    return {
      car,
      pickup,
      return: returnRecord,
      paid,
    };
  } catch {
    return { car: null, pickup: null, return: null, paid: false };
  }
}

export async function saveInspectionStore(store: InspectionStore): Promise<void> {
  await AsyncStorage.setItem(INSPECTION_STORAGE_KEY, JSON.stringify(store));
}
