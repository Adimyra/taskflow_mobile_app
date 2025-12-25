import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { scheduleTask } from '../utils/api';

const ScheduleTaskScreen = ({ route, navigation }: any) => {
    const { taskId, taskSubject } = route.params;
    const [loading, setLoading] = useState(false);

    // Get Today's Date in DD-MM-YYYY format
    const getToday = () => {
        const d = new Date();
        const day = (`0${d.getDate()}`).slice(-2);
        const month = (`0${d.getMonth() + 1}`).slice(-2);
        return `${day}-${month}-${d.getFullYear()}`;
    };

    const [formData, setFormData] = useState({
        date: getToday(),
        startTime: '',
        endTime: ''
    });

    const updateField = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        // Basic Validation
        if (!formData.date || !formData.startTime || !formData.endTime) {
            Alert.alert('Missing Fields', 'Please fill in all fields (Date, Start Time, End Time)');
            return;
        }

        const dateRegex = /^\d{2}-\d{2}-\d{4}$/;
        if (!dateRegex.test(formData.date)) {
            Alert.alert('Invalid Date', 'Date must be in DD-MM-YYYY format');
            return;
        }

        const timeRegex = /^\d{2}:\d{2}$/;
        if (!timeRegex.test(formData.startTime) || !timeRegex.test(formData.endTime)) {
            Alert.alert('Invalid Time', 'Time must be in HH:MM format (e.g., 09:30)');
            return;
        }

        setLoading(true);
        const result = await scheduleTask({
            taskId,
            ...formData
        });
        setLoading(false);

        if (result.success) {
            Alert.alert('Success', 'Task Scheduled Successfully!', [
                { text: 'OK', onPress: () => navigation.navigate('Calendar') } // Go to Calendar to see it
            ]);
        } else {
            Alert.alert('Error', result.error || 'Failed to schedule task');
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Schedule Task</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content}>
                <Text style={styles.taskSubject}>{taskSubject}</Text>
                <Text style={styles.helperText}>Assign a time slot for this task.</Text>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Date (DD-MM-YYYY)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="25-12-2024"
                        placeholderTextColor="#666"
                        keyboardType="numeric"
                        maxLength={10}
                        value={formData.date}
                        onChangeText={(t) => updateField('date', t)}
                    />
                </View>

                <View style={styles.row}>
                    <View style={styles.halfInput}>
                        <Text style={styles.label}>Start Time (HH:MM)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="09:00"
                            placeholderTextColor="#666"
                            keyboardType="numeric"
                            maxLength={5}
                            value={formData.startTime}
                            onChangeText={(t) => updateField('startTime', t)}
                        />
                    </View>
                    <View style={styles.halfInput}>
                        <Text style={styles.label}>End Time (HH:MM)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="10:00"
                            placeholderTextColor="#666"
                            keyboardType="numeric"
                            maxLength={5}
                            value={formData.endTime}
                            onChangeText={(t) => updateField('endTime', t)}
                        />
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity onPress={handleSubmit} style={styles.submitButton} disabled={loading}>
                    <Text style={styles.submitButtonText}>{loading ? 'Scheduling...' : 'Confirm Schedule'}</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1F2B',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 50,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    taskSubject: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    helperText: {
        color: '#888',
        fontSize: 14,
        marginBottom: 30,
    },
    formGroup: {
        marginBottom: 20,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    halfInput: {
        width: '48%',
    },
    label: {
        color: '#888',
        fontSize: 14,
        marginBottom: 10,
    },
    input: {
        backgroundColor: '#252A34',
        borderRadius: 10,
        padding: 15,
        color: '#fff',
        fontSize: 16,
        marginBottom: 10,
    },
    footer: {
        padding: 20,
        paddingBottom: 50,
    },
    submitButton: {
        backgroundColor: '#2E66E7',
        padding: 18,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ScheduleTaskScreen;
