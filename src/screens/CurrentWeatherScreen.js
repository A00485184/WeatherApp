
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button } from 'react-native';
import * as Location from 'expo-location';
import { fetchWeather } from '../services/api';

const CurrentWeatherScreen = () => {
    const [location, setLocation] = useState(null);
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);

    const getLocationAndWeather = async () => {
        setLoading(true);
        setErrorMsg(null);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                setLoading(false);
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setLocation(location);

            const weatherData = await fetchWeather(
                location.coords.latitude,
                location.coords.longitude
            );
            setWeather(weatherData);

        } catch (error) {
            setErrorMsg('Error fetching data: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getLocationAndWeather();
    }, []);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#0000ff" />
                <Text>Fetching your weather...</Text>
            </View>
        );
    }

    if (errorMsg) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>{errorMsg}</Text>
                <Button title="Retry" onPress={getLocationAndWeather} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Current Location</Text>
            {weather && weather.current_weather ? (
                <View style={styles.weatherCard}>
                    <Text style={styles.temp}>{weather.current_weather.temperature}°C</Text>
                    <Text style={styles.info}>Wind Speed: {weather.current_weather.windspeed} km/h</Text>
                    <Text style={styles.info}>Elevation: {weather.elevation}m</Text>
                    <Text style={styles.sub}>Lat: {location?.coords.latitude.toFixed(2)}, Lon: {location?.coords.longitude.toFixed(2)}</Text>
                </View>
            ) : (
                <Text>No weather data available.</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    weatherCard: {
        backgroundColor: 'white',
        padding: 30,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    temp: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#333',
    },
    info: {
        fontSize: 16,
        color: '#666',
        marginTop: 5,
    },
    sub: {
        fontSize: 12,
        color: '#999',
        marginTop: 20,
    },
    errorText: {
        color: 'red',
        marginBottom: 10,
        fontSize: 16,
        textAlign: 'center',
    },
});

export default CurrentWeatherScreen;
