
import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { searchCities, fetchWeather } from '../services/api';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';

const CityItem = ({ city, onSave, disabled }) => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleGetWeather = async () => {
        setLoading(true);
        try {
            const data = await fetchWeather(city.latitude, city.longitude);
            setWeather(data);
        } catch (error) {
            Alert.alert('Error', 'Could not fetch weather');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.card}>
            <View style={styles.cityInfo}>
                <Text style={styles.cityName}>{city.name}</Text>
                <Text style={styles.countryName}>{city.country}</Text>
                <Text style={styles.coords}>Lat: {city.latitude.toFixed(2)}, Lon: {city.longitude.toFixed(2)}</Text>
            </View>

            {weather ? (
                <View style={styles.weatherContainer}>
                    <Text style={styles.weatherText}>
                        {weather.current_weather.temperature}°C
                    </Text>
                    <Text style={styles.weatherSub}>
                        Wind: {weather.current_weather.windspeed} km/h
                    </Text>
                    <View style={styles.buttonSpacer} />
                    <Button
                        title={disabled ? "Limit Reached (Max 5)" : "Save Location"}
                        onPress={() => onSave(city)}
                        disabled={disabled}
                    />
                </View>
            ) : (
                <View style={styles.actionContainer}>
                    {loading ? (
                        <ActivityIndicator size="small" color="#0000ff" />
                    ) : (
                        <Button title="Get Weather" onPress={handleGetWeather} />
                    )}
                </View>
            )}
        </View>
    );
};

export default function SearchScreen() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [savedCount, setSavedCount] = useState(0);
    const db = useSQLiteContext();

    const fetchSavedCount = useCallback(async () => {
        try {
            const result = await db.getFirstAsync('SELECT COUNT(*) as count FROM locations');
            setSavedCount(result.count);
        } catch (error) {
            console.error('Failed to fetch count:', error);
        }
    }, [db]);

    useFocusEffect(
        useCallback(() => {
            fetchSavedCount();
        }, [fetchSavedCount])
    );

    const handleSearch = async () => {
        if (!query.trim()) return;
        setLoading(true);
        setResults([]); // Clear previous results
        try {
            const data = await searchCities(query);
            setResults(data || []);
        } catch (error) {
            Alert.alert('Error', 'Failed to search cities');
        } finally {
            setLoading(false);
        }
    };

    const saveLocation = async (city) => {
        try {
            // Check current count
            const result = await db.getFirstAsync('SELECT COUNT(*) as count FROM locations');

            if (result.count >= 5) {
                Alert.alert('Limit Reached', 'You can only save up to 5 locations. Please remove one first.');
                return;
            }

            // Check if already exists
            const existing = await db.getFirstAsync('SELECT * FROM locations WHERE name = ?', [city.name]);
            if (existing) {
                Alert.alert('Duplicate', 'This city is already saved.');
                return;
            }

            await db.runAsync(
                'INSERT INTO locations (name, latitude, longitude, country) VALUES (?, ?, ?, ?)',
                [city.name, city.latitude, city.longitude, city.country]
            );
            Alert.alert('Success', `${city.name} saved!`);
            fetchSavedCount(); // Update count after saving
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save location');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Search city (e.g. Halifax)..."
                    value={query}
                    onChangeText={setQuery}
                />
                <Button title="Search" onPress={handleSearch} disabled={loading} />
            </View>

            <FlatList
                data={results}
                keyExtractor={(item) => `${item.id}`}
                renderItem={({ item }) => (
                    <CityItem
                        city={item}
                        onSave={saveLocation}
                        disabled={savedCount >= 5}
                    />
                )}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        {loading ? 'Searching...' : 'No results found. Try searching for a city.'}
                    </Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff',
    },
    searchContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        gap: 10,
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        borderRadius: 5,
    },
    card: {
        marginBottom: 15,
        padding: 15,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        backgroundColor: '#f9f9f9',
    },
    cityInfo: {
        marginBottom: 10,
    },
    cityName: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    countryName: {
        color: '#666',
        marginBottom: 4,
    },
    coords: {
        fontSize: 12,
        color: '#999',
    },
    weatherContainer: {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    weatherText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    weatherSub: {
        fontSize: 14,
        color: '#7f8c8d',
        marginBottom: 10,
    },
    buttonSpacer: {
        height: 10,
    },
    actionContainer: {
        marginTop: 5,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#999',
    },
});
