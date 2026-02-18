
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Button, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import { fetchWeather } from '../services/api';

export default function SavedLocationsScreen() {
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(false);
    const db = useSQLiteContext();

    const loadLocations = useCallback(async () => {
        setLoading(true);
        try {
            const saved = await db.getAllAsync('SELECT * FROM locations');

            const locationsWithWeather = await Promise.all(
                saved.map(async (loc) => {
                    try {
                        const weather = await fetchWeather(loc.latitude, loc.longitude);
                        return {
                            ...loc,
                            temp: weather.current_weather?.temperature,
                            weathercode: weather.current_weather?.weathercode
                        };
                    } catch (e) {
                        return { ...loc, temp: null };
                    }
                })
            );

            setLocations(locationsWithWeather);
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to load saved locations");
        } finally {
            setLoading(false);
        }
    }, [db]);

    useFocusEffect(
        useCallback(() => {
            loadLocations();
        }, [loadLocations])
    );

    const removeLocation = async (id) => {
        try {
            await db.runAsync('DELETE FROM locations WHERE id = ?', [id]);
            loadLocations(); // Refresh list
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to remove location");
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={locations}
                keyExtractor={(item) => `${item.id}`}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View>
                            <Text style={styles.city}>{item.name}</Text>
                            <Text style={styles.temp}>
                                {item.temp !== null ? `${item.temp}°C` : 'N/A'}
                            </Text>
                        </View>
                        <Button title="Remove" color="red" onPress={() => removeLocation(item.id)} />
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.center}>
                        <Text>No saved locations (Max 5)</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
        backgroundColor: '#fff',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20
    },
    card: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f9f9f9',
        padding: 20,
        marginBottom: 10,
        borderRadius: 10,
        elevation: 2,
    },
    city: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    temp: {
        fontSize: 24,
        color: '#007AFF',
        marginTop: 5,
    },
});
