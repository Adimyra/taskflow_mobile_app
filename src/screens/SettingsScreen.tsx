import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import { validateServerUrl } from '../utils/api';

const SettingsScreen = ({ navigation }: any) => {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkExistingUrl();
    }, []);

    const checkExistingUrl = async () => {
        try {
            const savedUrl = await AsyncStorage.getItem('server_url');
            if (savedUrl) {
                setUrl(savedUrl);
            }
        } catch (error) {
            console.error('Failed to load URL', error);
        }
    };

    const validateAndSave = async () => {
        if (!url) {
            Alert.alert('Error', 'Please enter a URL');
            return;
        }

        setLoading(true);
        try {
            const result = await validateServerUrl(url);

            if (result.success && result.url) {
                await AsyncStorage.setItem('server_url', result.url);
                Alert.alert('Success', 'Connected to server successfully!');

                // Reset navigation to Home
                navigation.dispatch(
                    CommonActions.reset({
                        index: 0,
                        routes: [{ name: 'Login' }],
                    })
                );
            } else {
                Alert.alert('Error', result.error || 'Could not connect to server.');
            }
        } catch (error) {
            Alert.alert('Connection Failed', 'An unexpected error occurred.');
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Setup Connection</Text>
            <Text style={styles.label}>Enter ERPNext Server URL:</Text>
            <TextInput
                style={styles.input}
                placeholder="https://example.rpnext.com"
                value={url}
                onChangeText={setUrl}
                autoCapitalize="none"
                keyboardType="url"
            />

            <TouchableOpacity
                style={styles.button}
                onPress={validateAndSave}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.buttonText}>Connect</Text>
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#333',
    },
    label: {
        fontSize: 16,
        marginBottom: 10,
        color: '#666',
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 15,
        fontSize: 16,
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#0070f3',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default SettingsScreen;
