export type Car = {
  id: number;
  name: string;
  type: string;
  price: string;
  icon: string;
  bay: string;
};

export type InspectionPhoto = {
  vehicleId: number;
  phase: 'pickup' | 'return';
  side: 'Front' | 'Back' | 'Left' | 'Right';
  uri: string;
  capturedAt: string;
};

export type PickupInspectionRecord = {
  carId: number;
  carName: string;
  parkingBay: string;
  photos: InspectionPhoto[];
  completedAt: string;
  fuelLevel?: number;
  odometerReading?: number;
};

export type ReturnInspectionRecord = {
  carId: number;
  carName: string;
  parkingBay: string;
  photos: InspectionPhoto[];
  fuelLevel: number;
  odometerReading: number;
  completedAt: string;
};