# 🚗 Easy Ride – Your Ride, Your Way

A self-service car rental pickup and return inspection application designed to make vehicle rentals easier, faster, and more transparent.

## 📌 Project Overview

Easy Ride is a car rental inspection application that allows customers to complete vehicle pickup and return inspections digitally.

Customers can select a vehicle, record fuel and odometer readings, upload vehicle condition photos, and review the final rental receipt.

The application aims to reduce manual inspection work and maintain digital records of vehicle conditions before and after a rental.

## ✨ Features

- **Customer Entry:** Enter customer details to access the application.
- **Vehicle Selection:** View and select available vehicles.
- **Pickup Inspection:** Record fuel level and odometer readings.
- **Vehicle Photo Upload:** Upload four vehicle photos (front, back, left, and right).
- **Payment Status:** View simulated payment or deposit status.
- **Active Rental:** Preserve active rental information using local storage.
- **Return Inspection:** Record updated vehicle readings and upload return photos.
- **Inspection Comparison:** Review pickup and return information.
- **Final Receipt:** View rental and inspection details.
- **API Caching:** 30-second in-memory cache for the vehicle listing API.
- **Request Logging:** Record API request details, status codes, and response times.

## 🛠️ Technology Stack

### Frontend
- React Native
- Expo
- TypeScript

### Backend
- Node.js
- Express.js
- REST APIs

### Database and Storage
- SQLite – Structured data storage
- Cloudinary – Vehicle inspection image storage
- AsyncStorage – Local rental data persistence

## 🏗️ Architecture

The application follows a frontend and Backend-for-Frontend (BFF) approach.

- **Frontend:** Provides the customer interface and handles user interactions.
- **Backend (BFF):** Handles API requests, business logic, image uploads, and communication with the database.
- **SQLite:** Stores inspection records and related information.
- **Cloudinary:** Stores uploaded vehicle inspection images.

## 🔄 Application Workflow

1. Customer enters their details.
2. Customer selects a vehicle.
3. Pickup inspection is completed with fuel level, odometer reading, and photos.
4. Payment/deposit status is displayed.
5. Rental becomes active.
6. Customer completes the return inspection.
7. Pickup and return details are reviewed.
8. Final receipt is displayed.

## 📂 Project Structure

```text
Easy-Ride/
│
├── app/                  # Application screens and navigation
├── components/           # Reusable UI components
├── server/               # Backend application
├── submission/           # Hackathon submission documents
├── assets/               # Application assets
├── App.tsx               # Application entry point
├── package.json
└── README.md
```

*Note: The structure above gives a high-level overview. Refer to the repository for the complete project structure.*

## ⚙️ Installation and Setup

### Prerequisites
- Node.js and npm
- Expo development environment
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Lekshmipriya34/easy-ride.git
```

### 2. Navigate to the project

```bash
cd easy-ride
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Configure the backend

Navigate to the `server` directory and install its dependencies:

```bash
cd server
npm install
```

Configure the required environment variables using the provided `.env.example` file. Add your own Cloudinary credentials and other required configuration values in a local `.env` file.

**Important:** Never upload your `.env` file or private API credentials to GitHub.

### 5. Run the application

Start the backend using the start command configured in the server's `package.json`.

Start the Expo frontend from the project root using:

```bash
npx expo start
```

Follow the Expo instructions to open the application in your development environment.

## 🔐 Important Notes

- The login is a demonstration flow and does not implement real authentication.
- Payment and deposit status are simulated; no actual payment gateway is integrated.
- Cloudinary is used for image storage.
- The application uses SQLite for structured inspection records.
- The vehicle listing API uses a 30-second in-memory cache.

## 🚀 Future Enhancements

- Real authentication and user management.
- Payment gateway integration.
- Automated refund processing.
- Vehicle lock and hardware integration.
- Advanced monitoring and alerting.
- Improved security and scalability.

## 👩‍💻 Developer

**Lekshmi Priya S S**

GitHub: [Lekshmipriya34](https://github.com/Lekshmipriya34)

## 📄 Project Submission

This project was developed as an individual hackathon submission.

**Project Name:** Easy Ride  
**Tagline:** Your Ride, Your Way.

Thank you for visiting my project! ❤️
