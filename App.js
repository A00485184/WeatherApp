
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SQLiteProvider } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';

import CurrentWeatherScreen from './src/screens/CurrentWeatherScreen';
import SearchScreen from './src/screens/SearchScreen';
import SavedLocationsScreen from './src/screens/SavedLocationsScreen';
import { migrateDbIfNeeded } from './src/db/database';

const Tab = createBottomTabNavigator();

export default function App() {
    return (
        <SQLiteProvider databaseName="weather.db" onInit={migrateDbIfNeeded}>
            <NavigationContainer>
                <Tab.Navigator
                    screenOptions={({ route }) => ({
                        tabBarIcon: ({ focused, color, size }) => {
                            let iconName;

                            if (route.name === 'Current') {
                                iconName = focused ? 'cloud' : 'cloud-outline';
                            } else if (route.name === 'Search') {
                                iconName = focused ? 'search' : 'search-outline';
                            } else if (route.name === 'Saved') {
                                iconName = focused ? 'list' : 'list-outline';
                            }

                            // You can return any component that you like here!
                            return <Ionicons name={iconName} size={size} color={color} />;
                        },
                        tabBarActiveTintColor: 'tomato',
                        tabBarInactiveTintColor: 'gray',
                    })}
                >
                    <Tab.Screen name="Current" component={CurrentWeatherScreen} />
                    <Tab.Screen name="Search" component={SearchScreen} />
                    <Tab.Screen name="Saved" component={SavedLocationsScreen} />
                </Tab.Navigator>
            </NavigationContainer>
            <StatusBar style="auto" />
        </SQLiteProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
