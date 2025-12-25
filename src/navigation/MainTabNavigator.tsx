import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

import DashboardScreen from '../screens/DashboardScreen';
import DayPlannerScreen from '../screens/DayPlannerScreen';
import AddTaskScreen from '../screens/AddTaskScreen';
import TaskScreen from '../screens/TaskScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const CustomTabBarButton = ({ children, onPress }: any) => (
    <TouchableOpacity
        style={{
            top: -20,
            justifyContent: 'center',
            alignItems: 'center',
            ...styles.shadow,
        }}
        onPress={onPress}
    >
        <View style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: '#2E66E7',
            justifyContent: 'center',
            alignItems: 'center',
        }}>
            {children}
        </View>
    </TouchableOpacity >
);

const MainTabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                tabBarShowLabel: true,
                headerShown: false,
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 0,
                    backgroundColor: '#1A1F2B',
                    borderTopWidth: 0,
                    height: 80,
                    paddingBottom: 20,
                    ...styles.shadow,
                },
                tabBarActiveTintColor: '#2E66E7',
                tabBarInactiveTintColor: '#748c94',
            }}
        >
            <Tab.Screen
                name="Home"
                component={DashboardScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Ionicons name={focused ? 'home' : 'home-outline'} size={25} color={focused ? '#2E66E7' : '#748c94'} />
                    ),
                }}
            />
            <Tab.Screen
                name="Calendar"
                component={DayPlannerScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={25} color={focused ? '#2E66E7' : '#748c94'} />
                    ),
                }}
            />
            <Tab.Screen
                name="Add"
                component={AddTaskScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Ionicons name="add" size={30} color="#fff" />
                    ),
                    tabBarButton: (props) => (
                        <CustomTabBarButton {...props} />
                    ),
                    tabBarLabel: () => null,
                }}
            />
            <Tab.Screen
                name="Tasks"
                component={TaskScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Ionicons name={focused ? 'list' : 'list-outline'} size={25} color={focused ? '#2E66E7' : '#748c94'} />
                    ),
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Ionicons name={focused ? 'settings' : 'settings-outline'} size={25} color={focused ? '#2E66E7' : '#748c94'} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    shadow: {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.5,
        elevation: 5,
    },
});

export default MainTabNavigator;
