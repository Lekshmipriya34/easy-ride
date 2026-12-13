# Inspection photo storage

The current implementation stores inspection metadata locally with
`@react-native-async-storage/async-storage`. This includes:

- Vehicle ID
- Inspection phase
- Vehicle angle
- Photo URI
- Capture timestamp
- Fuel level and odometer reading for return inspections

The Express API also accepts and returns pickup and return inspection metadata.
At this stage, API records are kept in memory and are reset when the server
restarts.

Photo URIs are local device/browser URIs. They are useful for displaying
captured images in the current app session, but they are not permanent cloud
URLs and may become inaccessible after the app is restarted or on another
device.

Cloud photo storage is not configured. A future integration will upload photos
to an object-storage provider, store the returned permanent URL or object key
in SQL/MongoDB, and keep real local URIs out of long-term database records.
