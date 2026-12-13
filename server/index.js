const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

const serverEnvPath = path.join(__dirname, '.env');
if (fs.existsSync(serverEnvPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(serverEnvPath);
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const corsOrigin = process.env.CORS_ORIGIN || '*';
const databasePath =
  process.env.SQLITE_DB_PATH || path.join(__dirname, 'data', 'easyride.sqlite');

app.use(cors({ origin: corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const responseTimeMs =
      Number(process.hrtime.bigint() - start) / 1_000_000;
    const statusCode = res.statusCode;
    const logEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      endpoint: req.originalUrl,
      statusCode,
      responseTimeMs: Number(responseTimeMs.toFixed(2)),
      level: statusCode >= 400 ? 'error' : 'info',
    };

    if (res.locals.errorContext) {
      logEntry.error = res.locals.errorContext;
    }

    console.log(JSON.stringify(logEntry));
  });

  next();
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const inspectionUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 4,
  },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype.startsWith('image/')) {
      callback(new Error('Only image files are accepted'));
      return;
    }
    callback(null, true);
  },
}).fields([
  { name: 'photoFront', maxCount: 1 },
  { name: 'photoBack', maxCount: 1 },
  { name: 'photoLeft', maxCount: 1 },
  { name: 'photoRight', maxCount: 1 },
]);

const cars = [
  { id: 1, name: 'Hyundai Creta', type: 'SUV · Automatic', price: '₹2,500/day', icon: '🚙', bay: 'A-01' },
  { id: 2, name: 'Maruti Swift', type: 'Hatchback · Manual', price: '₹1,500/day', icon: '🚗', bay: 'A-02' },
  { id: 3, name: 'Honda City', type: 'Sedan · Automatic', price: '₹2,000/day', icon: '🚘', bay: 'A-03' },
];

const CARS_CACHE_TTL_MS = 30_000;
let carsCache = null;
let carsCacheExpiresAt = 0;

function getCachedCars() {
  const now = Date.now();

  if (carsCache && now < carsCacheExpiresAt) {
    console.log('CACHE HIT - GET /api/cars');
    return carsCache;
  }

  console.log('CACHE MISS - GET /api/cars');
  carsCache = cars;
  carsCacheExpiresAt = now + CARS_CACHE_TTL_MS;
  return carsCache;
}

function invalidateCarsCache() {
  carsCache = null;
  carsCacheExpiresAt = 0;
}

const SIDES = ['Front', 'Back', 'Left', 'Right'];

let database;

try {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  database = new DatabaseSync(databasePath);
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS inspections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      car_id INTEGER NOT NULL,
      phase TEXT NOT NULL CHECK (phase IN ('pickup', 'return')),
      car_name TEXT NOT NULL,
      parking_bay TEXT NOT NULL,
      fuel_level REAL,
      odometer_reading REAL,
      completed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inspection_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inspection_id INTEGER NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
      vehicle_id INTEGER NOT NULL,
      phase TEXT NOT NULL CHECK (phase IN ('pickup', 'return')),
      side TEXT NOT NULL CHECK (side IN ('Front', 'Back', 'Left', 'Right')),
      uri TEXT NOT NULL,
      captured_at TEXT NOT NULL,
      UNIQUE (inspection_id, side)
    );

    CREATE INDEX IF NOT EXISTS inspections_car_phase_id
      ON inspections (car_id, phase, id);
    CREATE INDEX IF NOT EXISTS inspection_photos_inspection_id
      ON inspection_photos (inspection_id, id);
  `);
} catch (error) {
  console.error('Failed to initialize the SQLite inspection database', error);
  process.exit(1);
}

function validatePhotos(photos, phase, vehicleId) {
  return (
    Array.isArray(photos) &&
    photos.length === 4 &&
    photos.every(photo =>
      photo &&
      photo.vehicleId === vehicleId &&
      photo.phase === phase &&
      SIDES.includes(photo.side) &&
      typeof photo.uri === 'string' &&
      photo.uri.length > 0 &&
      typeof photo.capturedAt === 'string'
    ) &&
    SIDES.every(side => photos.some(photo => photo.side === side))
  );
}

function parseMultipartRecord(req) {
  if (typeof req.body.record !== 'string') {
    return null;
  }

  try {
    return JSON.parse(req.body.record);
  } catch {
    return null;
  }
}

function validateMultipartFiles(files) {
  if (!files || typeof files !== 'object') {
    return false;
  }

  const fieldNames = [
    ['Front', 'photoFront'],
    ['Back', 'photoBack'],
    ['Left', 'photoLeft'],
    ['Right', 'photoRight'],
  ];

  return fieldNames.every(([side, fieldName]) => {
    const fieldFiles = files[fieldName];
    return (
      Array.isArray(fieldFiles) &&
      fieldFiles.length === 1 &&
      fieldFiles[0].mimetype.startsWith('image/') &&
      fieldFiles[0].buffer?.length > 0
    );
  });
}

function cleanupCloudinaryUploads(uploaded) {
  return Promise.allSettled(
    uploaded.map(upload =>
      cloudinary.uploader.destroy(upload.public_id, {
        resource_type: 'image',
        invalidate: true,
      })
    )
  );
}

function uploadInspectionPhoto(file, record, side) {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error('Cloudinary environment variables are not configured');
  }

  const timestamp = Date.now();
  const folder = `${process.env.CLOUDINARY_FOLDER || 'easy-ride/inspections'}/${record.phase}`;
  const publicId = `${record.phase}-${record.carId}-${timestamp}-${side.toLowerCase()}`;

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'image',
        overwrite: false,
      },
      (error, result) => {
        if (error || !result?.secure_url || !result?.public_id) {
          reject(error || new Error('Cloudinary returned an invalid upload result'));
          return;
        }
        resolve({
          public_id: result.public_id,
          secure_url: result.secure_url,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
}

async function uploadMultipartPhotos(record, files, phase) {
  const uploaded = [];
  const sideFields = [
    ['Front', 'photoFront'],
    ['Back', 'photoBack'],
    ['Left', 'photoLeft'],
    ['Right', 'photoRight'],
  ];

  try {
    for (const [side, fieldName] of sideFields) {
      const photo = record.photos.find(candidate => candidate.side === side);
      if (!photo) {
        throw new Error(`Missing ${side} photo metadata`);
      }

      const result = await uploadInspectionPhoto(
        files[fieldName][0],
        {
          phase,
          carId: record.carId,
        },
        side,
      );
      uploaded.push(result);
      photo.uri = result.secure_url;
    }

    return uploaded;
  } catch (error) {
    await cleanupCloudinaryUploads(uploaded);
    throw error;
  }
}

function persistInspection(record, phase) {
  database.exec('BEGIN IMMEDIATE');

  try {
    const result = database.prepare(`
      INSERT INTO inspections (
        car_id, phase, car_name, parking_bay, fuel_level,
        odometer_reading, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      record.carId,
      phase,
      record.carName,
      record.parkingBay,
      record.fuelLevel ?? null,
      record.odometerReading ?? null,
      record.completedAt,
    );
    const inspectionId = Number(result.lastInsertRowid);
    const insertPhoto = database.prepare(`
      INSERT INTO inspection_photos (
        inspection_id, vehicle_id, phase, side, uri, captured_at
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const photo of record.photos) {
      insertPhoto.run(
        inspectionId,
        photo.vehicleId,
        photo.phase,
        photo.side,
        photo.uri,
        photo.capturedAt,
      );
    }

    database.exec('COMMIT');
  } catch (error) {
    try {
      database.exec('ROLLBACK');
    } catch (rollbackError) {
      console.error('Failed to roll back an inspection transaction', rollbackError);
    }
    throw error;
  }
}

function getInspections(carId, phase) {
  const rows = database.prepare(`
    SELECT id, car_id, car_name, parking_bay, fuel_level,
      odometer_reading, completed_at
    FROM inspections
    WHERE car_id = ? AND phase = ?
    ORDER BY id
  `).all(carId, phase);
  const getPhotos = database.prepare(`
    SELECT vehicle_id, phase, side, uri, captured_at
    FROM inspection_photos
    WHERE inspection_id = ?
    ORDER BY id
  `);

  return rows.map(row => {
    const record = {
      carId: row.car_id,
      carName: row.car_name,
      parkingBay: row.parking_bay,
      photos: getPhotos.all(row.id).map(photo => ({
        vehicleId: photo.vehicle_id,
        phase: photo.phase,
        side: photo.side,
        uri: photo.uri,
        capturedAt: photo.captured_at,
      })),
      completedAt: row.completed_at,
    };

    if (row.fuel_level !== null) {
      record.fuelLevel = row.fuel_level;
    }
    if (row.odometer_reading !== null) {
      record.odometerReading = row.odometer_reading;
    }

    return record;
  });
}

app.get('/api/cars', (req, res) => {
  res.json(getCachedCars());
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Easy Ride API',
  });
});

app.post('/api/inspections/pickup', inspectionUpload, async (req, res) => {
  const isMultipart = req.is('multipart/form-data');
  if (!isMultipart) {
    res.locals.errorContext = {
      code: 'MULTIPART_REQUIRED',
      message: 'Multipart image upload required',
    };
    return res.status(400).json({
      error: 'Multipart image upload required',
    });
  }
  const record = isMultipart ? parseMultipartRecord(req) : req.body;
  if (
    !record ||
    !Number.isInteger(record.carId) ||
    typeof record.carName !== 'string' ||
    typeof record.parkingBay !== 'string' ||
    typeof record.completedAt !== 'string' ||
    (record.fuelLevel !== undefined &&
      (!Number.isFinite(record.fuelLevel) ||
        record.fuelLevel < 0 ||
        record.fuelLevel > 100)) ||
    (record.odometerReading !== undefined &&
      (!Number.isFinite(record.odometerReading) || record.odometerReading < 0)) ||
    (!validatePhotos(record.photos, 'pickup', record.carId) ||
      !validateMultipartFiles(req.files))
  ) {
    res.locals.errorContext = {
      code: 'INVALID_PICKUP_RECORD',
      message: 'Invalid pickup inspection record',
    };
    return res.status(400).json({
      error: 'Invalid pickup inspection record',
    });
  }

  let uploaded = [];

  try {
    if (isMultipart) {
      uploaded = await uploadMultipartPhotos(record, req.files, 'pickup');
    }
    persistInspection(record, 'pickup');
    return res.status(201).json({ status: 'saved', record });
  } catch (error) {
    if (uploaded.length > 0) {
      await cleanupCloudinaryUploads(uploaded);
    }
    res.locals.errorContext = {
      code: 'PICKUP_PERSISTENCE_ERROR',
      message: 'Failed to persist pickup inspection',
    };
    console.error('Failed to persist pickup inspection', error);
    if (
      error?.message === 'Cloudinary environment variables are not configured'
    ) {
      return res.status(503).json({
        error: 'Cloudinary upload is not configured',
      });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/inspections/return', inspectionUpload, async (req, res) => {
  const isMultipart = req.is('multipart/form-data');
  if (!isMultipart) {
    res.locals.errorContext = {
      code: 'MULTIPART_REQUIRED',
      message: 'Multipart image upload required',
    };
    return res.status(400).json({
      error: 'Multipart image upload required',
    });
  }
  const record = isMultipart ? parseMultipartRecord(req) : req.body;
  if (
    !record ||
    !Number.isInteger(record.carId) ||
    typeof record.carName !== 'string' ||
    typeof record.parkingBay !== 'string' ||
    typeof record.completedAt !== 'string' ||
    !Number.isFinite(record.fuelLevel) ||
    record.fuelLevel < 0 ||
    record.fuelLevel > 100 ||
    !Number.isFinite(record.odometerReading) ||
    record.odometerReading < 0 ||
    (!validatePhotos(record.photos, 'return', record.carId) ||
      !validateMultipartFiles(req.files))
  ) {
    res.locals.errorContext = {
      code: 'INVALID_RETURN_RECORD',
      message: 'Invalid return inspection record',
    };
    return res.status(400).json({
      error: 'Invalid return inspection record',
    });
  }

  let uploaded = [];

  try {
    const pickupRecord = database.prepare(`
      SELECT odometer_reading
      FROM inspections
      WHERE car_id = ? AND phase = 'pickup'
      ORDER BY id DESC
      LIMIT 1
    `).get(record.carId);
    if (
      typeof pickupRecord?.odometer_reading === 'number' &&
      record.odometerReading < pickupRecord.odometer_reading
    ) {
      res.locals.errorContext = {
        code: 'INVALID_RETURN_ODOMETER',
        message: 'Return odometer is below the pickup odometer',
      };
      return res.status(400).json({
        error: `Return odometer must be at least ${pickupRecord.odometer_reading} km`,
      });
    }

    if (isMultipart) {
      uploaded = await uploadMultipartPhotos(record, req.files, 'return');
    }
    persistInspection(record, 'return');
    return res.status(201).json({ status: 'saved', record });
  } catch (error) {
    if (uploaded.length > 0) {
      await cleanupCloudinaryUploads(uploaded);
    }
    res.locals.errorContext = {
      code: 'RETURN_PERSISTENCE_ERROR',
      message: 'Failed to persist return inspection',
    };
    console.error('Failed to persist return inspection', error);
    if (
      error?.message === 'Cloudinary environment variables are not configured'
    ) {
      return res.status(503).json({
        error: 'Cloudinary upload is not configured',
      });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/inspections/:carId', (req, res) => {
  const carId = Number(req.params.carId);
  if (!Number.isInteger(carId)) {
    res.locals.errorContext = {
      code: 'INVALID_VEHICLE_ID',
      message: 'Invalid vehicle ID',
    };
    return res.status(400).json({
      error: 'Invalid vehicle ID',
    });
  }

  try {
    return res.json({
      pickup: getInspections(carId, 'pickup'),
      return: getInspections(carId, 'return'),
    });
  } catch (error) {
    res.locals.errorContext = {
      code: 'INSPECTION_RETRIEVAL_ERROR',
      message: 'Failed to retrieve inspection records',
    };
    console.error('Failed to retrieve inspection records', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.use((req, res) => {
  res.locals.errorContext = {
    code: 'NOT_FOUND',
    message: 'Not found',
  };
  res.status(404).json({
    error: 'Not found',
    path: req.path,
  });
});

app.use((error, req, res, next) => {
  res.locals.errorContext = {
    code: 'UNHANDLED_SERVER_ERROR',
    message: 'Unhandled server error',
  };
  console.error(error);
  if (
    error instanceof multer.MulterError ||
    error?.message === 'Only image files are accepted'
  ) {
    return res.status(400).json({
      error: error.message,
    });
  }
  res.status(error.status || 500).json({
    error: 'Internal server error',
  });
});

const server = app.listen(PORT, () => {
  console.log(`Easy Ride server running on http://localhost:${PORT}`);
});

function closeServer() {
  server.close(() => {
    database.close();
    process.exit(0);
  });
}

process.once('SIGINT', closeServer);
process.once('SIGTERM', closeServer);