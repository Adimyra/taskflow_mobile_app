import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createTask } from '../utils/api';

const AddTaskScreen = ({ navigation }: any) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        subject: '',
        description: '',
        startDate: '',
        endDate: '',
        expectedTime: '',
        priority: 'Medium',
        status: 'Open'
    });

    const updateField = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNext = () => {
        if (step === 1) {
            if (!formData.subject.trim()) {
                Alert.alert('Required', 'Please enter a task subject');
                return;
            }
        }
        if (step === 2) {
            // Basic date validation regex for DD-MM-YYYY
            const dateRegex = /^\d{2}-\d{2}-\d{4}$/;
            if (formData.startDate && !dateRegex.test(formData.startDate)) {
                Alert.alert('Invalid Date', 'Start Date must be in DD-MM-YYYY format');
                return;
            }
            if (formData.endDate && !dateRegex.test(formData.endDate)) {
                Alert.alert('Invalid Date', 'End Date must be in DD-MM-YYYY format');
                return;
            }
        }
        setStep(prev => prev + 1);
    };

    const handleBack = () => {
        setStep(prev => prev - 1);
    };

    const handleSubmit = async () => {
        setLoading(true);
        const result = await createTask(formData);
        setLoading(false);

        if (result.success) {
            Alert.alert('Success', 'Task created successfully!', [
                { text: 'OK', onPress: () => navigation.navigate('Home') }
            ]);
        } else {
            Alert.alert('Error', result.error || 'Failed to create task');
        }
    };

    const renderStep1 = () => (
        <View>
            <Text style={styles.stepTitle}>Let's start with the basics</Text>

            <Text style={styles.label}>Task Subject *</Text>
            <TextInput
                style={styles.input}
                placeholder="e.g. Design Homepage"
                placeholderTextColor="#666"
                value={formData.subject}
                onChangeText={(t) => updateField('subject', t)}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add details..."
                placeholderTextColor="#666"
                multiline
                numberOfLines={4}
                value={formData.description}
                onChangeText={(t) => updateField('description', t)}
            />
        </View>
    );

    const renderStep2 = () => (
        <View>
            <Text style={styles.stepTitle}>Timeline & Effort</Text>

            <Text style={styles.label}>Start Date (DD-MM-YYYY)</Text>
            <TextInput
                style={styles.input}
                placeholder="25-12-2024"
                placeholderTextColor="#666"
                keyboardType="numeric"
                maxLength={10}
                value={formData.startDate}
                onChangeText={(t) => updateField('startDate', t)}
            />

            <Text style={styles.label}>End Date (DD-MM-YYYY)</Text>
            <TextInput
                style={styles.input}
                placeholder="31-12-2024"
                placeholderTextColor="#666"
                keyboardType="numeric"
                maxLength={10}
                value={formData.endDate}
                onChangeText={(t) => updateField('endDate', t)}
            />

            <Text style={styles.label}>Expected Time (Hours)</Text>
            <TextInput
                style={styles.input}
                placeholder="e.g. 4"
                placeholderTextColor="#666"
                keyboardType="numeric"
                value={formData.expectedTime}
                onChangeText={(t) => updateField('expectedTime', t)}
            />
        </View>
    );

    const renderStep3 = () => (
        <View>
            <Text style={styles.stepTitle}>Priority & Status</Text>

            <Text style={styles.label}>Priority</Text>
            <View style={styles.optionsContainer}>
                {['Low', 'Medium', 'High', 'Urgent'].map(p => (
                    <TouchableOpacity
                        key={p}
                        style={[styles.optionChip, formData.priority === p && styles.optionChipSelected]}
                        onPress={() => updateField('priority', p)}
                    >
                        <Text style={[styles.optionText, formData.priority === p && styles.optionTextSelected]}>{p}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.label}>Status</Text>
            <View style={styles.optionsContainer}>
                {['Open', 'Working', 'Pending Review', 'Overdue'].map(s => (
                    <TouchableOpacity
                        key={s}
                        style={[styles.optionChip, formData.status === s && styles.optionChipSelected]}
                        onPress={() => updateField('status', s)}
                    >
                        <Text style={[styles.optionText, formData.status === s && styles.optionTextSelected]}>{s}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>New Task</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${(step / 3) * 100}%` }]} />
            </View>

            <ScrollView style={styles.content}>
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
            </ScrollView>

            <View style={styles.footer}>
                {step > 1 ? (
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <Text style={styles.backButtonText}>Back</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={{ flex: 1 }} />
                )}

                {step < 3 ? (
                    <TouchableOpacity onPress={handleNext} style={styles.nextButton}>
                        <Text style={styles.nextButtonText}>Next</Text>
                        <Ionicons name="arrow-forward" size={20} color="#fff" />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity onPress={handleSubmit} style={styles.submitButton} disabled={loading}>
                        <Text style={styles.submitButtonText}>{loading ? 'Creating...' : 'Create Task'}</Text>
                    </TouchableOpacity>
                )}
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
    closeButton: {
        padding: 5,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    progressContainer: {
        height: 4,
        backgroundColor: '#333',
        width: '100%',
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#2E66E7',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    stepTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
    },
    label: {
        color: '#888',
        fontSize: 14,
        marginBottom: 10,
        marginTop: 10,
    },
    input: {
        backgroundColor: '#252A34',
        borderRadius: 10,
        padding: 15,
        color: '#fff',
        fontSize: 16,
        marginBottom: 10,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    optionsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    optionChip: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#444',
        marginRight: 10,
        marginBottom: 10,
    },
    optionChipSelected: {
        backgroundColor: '#2E66E7',
        borderColor: '#2E66E7',
    },
    optionText: {
        color: '#888',
        fontSize: 14,
    },
    optionTextSelected: {
        color: '#fff',
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingBottom: 100, // Increased to clear the Tab Bar (height 80)
    },
    backButton: {
        padding: 15,
        flex: 1,
    },
    backButtonText: {
        color: '#888',
        fontSize: 16,
    },
    nextButton: {
        backgroundColor: '#2E66E7',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 15,
        borderRadius: 30,
        flex: 1,
        marginLeft: 20,
    },
    nextButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginRight: 10,
    },
    submitButton: {
        backgroundColor: '#4CC2B3',
        padding: 15,
        borderRadius: 30,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 20,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default AddTaskScreen;
