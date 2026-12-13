import {
  Car,
  PickupInspectionRecord,
  ReturnInspectionRecord,
} from './types';

const INSPECTION_REQUEST_TIMEOUT_MS = 60000;

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;

export const API_URL =
  configuredApiUrl?.replace(/\/$/, '') || 'http://localhost:3000';

export function isCar(value: unknown): value is Car {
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

export async function fetchCars(signal?: AbortSignal): Promise<Car[]> {
  const response = await fetch(`${API_URL}/api/cars`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Cars API returned HTTP ${response.status}`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data) || !data.every(isCar)) {
    throw new Error('Cars API returned an invalid response');
  }

  return data;
}

export async function savePickupInspection(
  record: PickupInspectionRecord,
): Promise<PickupInspectionRecord> {
  return postInspection('/api/inspections/pickup', record) as Promise<PickupInspectionRecord>;
}

export async function saveReturnInspection(
  record: ReturnInspectionRecord,
): Promise<ReturnInspectionRecord> {
  return postInspection('/api/inspections/return', record) as Promise<ReturnInspectionRecord>;
}

async function postInspection(
  path: string,
  record: PickupInspectionRecord | ReturnInspectionRecord,
): Promise<PickupInspectionRecord | ReturnInspectionRecord> {
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    INSPECTION_REQUEST_TIMEOUT_MS,
  );

  try {
    const formData = new FormData();
    formData.append('record', JSON.stringify(record));

    const sideFields = {
      Front: 'photoFront',
      Back: 'photoBack',
      Left: 'photoLeft',
      Right: 'photoRight',
    } as const;

    for (const photo of record.photos) {
      const fieldName = sideFields[photo.side];
      await appendPhoto(formData, fieldName, photo.uri, `${photo.side.toLowerCase()}.jpg`);
    }

    const response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      let message = `Inspection API returned HTTP ${response.status}`;
      try {
        const errorBody = await response.json() as { error?: string };
        if (errorBody.error) {
          message = errorBody.error;
        }
      } catch {
        // Keep the HTTP status message when the response has no JSON body.
      }
      throw new Error(message);
    }

    const data = await response.json() as {
      status?: string;
      record?: PickupInspectionRecord | ReturnInspectionRecord;
    };

    if (data.status !== 'saved' || !data.record) {
      throw new Error('Inspection API returned an invalid response');
    }

    return data.record;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(
        `Inspection API request timed out after ${INSPECTION_REQUEST_TIMEOUT_MS} ms`,
      );
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function appendPhoto(
  formData: FormData,
  fieldName: string,
  uri: string,
  fileName: string,
): Promise<void> {
  if (uri.startsWith('blob:')) {
    const blob = await fetch(uri).then(response => response.blob());
    formData.append(fieldName, blob, fileName);
    return;
  }

  formData.append(
    fieldName,
    {
      uri,
      name: fileName,
      type: 'image/jpeg',
    } as unknown as Blob,
  );
}
