
# React Native Weather App

A simple weather application built with Expo, React Native, and Open-Meteo API.

## Features
- **Current Weather**: Uses GPS to fetch current local weather.
- **Search**: Find cities globally and view their weather.
- **Saved Locations**: Save up to 5 favorite cities (persisted via SQLite).

## Setup Instructions

1.  **Initialize Project** (if not already done):
    This project uses Expo. Ensure you have Node.js installed.

2.  **Install Dependencies**:
    Run the following command in the project root (`WeatherApp` directory) to install all required packages:

    ```bash
    npx expo install expo-location expo-sqlite expo-status-bar @react-navigation/native @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context
    ```

    Also ensure `@expo/vector-icons` is installed (usually included in Expo).

3.  **Run the App**:
    Start the development server:

    ```bash
    npx expo start
    ```

    - Scan the QR code with the **Expo Go** app on your Android/iOS device.
    - Press `a` to run on Android Emulator or `i` for iOS Simulator.

## Project Structure
- `App.js`: Main entry point setting up Navigation and Database Provider.
- `src/screens/`: Screen components (Current, Search, Saved).
- `src/services/`: API interaction logic.
- `src/db/`: SQLite database initialization and helper functions.

## API Usage
- **Open-Meteo Forecast API**: Fetches weather data.
- **Open-Meteo Geocoding API**: Searches for city coordinates.
- No API key required for non-commercial use.

## Notes
- The app uses `expo-sqlite` with the modern `useSQLiteContext` hook.
- Location permissions are requested on the "Current" screen.
