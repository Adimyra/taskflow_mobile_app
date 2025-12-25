import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import SettingsScreen from '../screens/SettingsScreen';
import LoginScreen from '../screens/LoginScreen';
import MainTabNavigator from './MainTabNavigator';
import TaskDetailScreen from '../screens/TaskDetailScreen';
import ScheduleTaskScreen from '../screens/ScheduleTaskScreen';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { validateSession } from '../utils/api';

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

const Stack = createStackNavigator();

const AppNavigator = () => {
    const [initialRoute, setInitialRoute] = React.useState<string | null>(null);

    React.useEffect(() => {
        checkUrl();
    }, []);

    const checkUrl = async () => {
        try {
            const url = await AsyncStorage.getItem('server_url');
            if (!url) {
                setInitialRoute('Settings');
                return;
            }

            const user = await AsyncStorage.getItem('user_id');
            if (user) {
                // Validate session with server
                const isValid = await validateSession();
                if (isValid) {
                    setInitialRoute('Home');
                } else {
                    // Session invalid or expired
                    await AsyncStorage.removeItem('user_id');
                    setInitialRoute('Login');
                }
            } else {
                setInitialRoute('Login');
            }
        } catch {
            setInitialRoute('Settings');
        }
    };

    if (initialRoute === null) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName={initialRoute}>
                <Stack.Screen
                    name="Settings"
                    component={SettingsScreen}
                    options={{ title: 'Setup', headerShown: false }}
                />
                <Stack.Screen
                    name="Login"
                    component={LoginScreen}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="Home"
                    component={MainTabNavigator}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="TaskDetail"
                    component={TaskDetailScreen}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="ScheduleTask"
                    component={ScheduleTaskScreen}
                    options={{ headerShown: false }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
