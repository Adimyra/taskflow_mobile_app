import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getTaskDetails } from '../utils/api';

const TaskDetailScreen = ({ route, navigation }: any) => {
    const { taskId } = route.params;
    const [task, setTask] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDetails();
    }, []);

    const loadDetails = async () => {
        const response = await getTaskDetails(taskId);
        if (response.success) {
            setTask(response.data);
        }
        setLoading(false);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2E66E7" />
            </View>
        );
    }

    if (!task) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>Task not found</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Task Details</Text>
                <TouchableOpacity>
                    <Ionicons name="create-outline" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
                {/* Meta Header */}
                <View style={styles.metaRow}>
                    <View style={[styles.badge, { backgroundColor: '#2E66E720' }]}>
                        <Text style={[styles.badgeText, { color: '#2E66E7' }]}>{task.priority} Priority</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: '#4CC2B320' }]}>
                        <Text style={[styles.badgeText, { color: '#4CC2B3' }]}>{task.status}</Text>
                    </View>
                </View>

                {/* Title */}
                <Text style={styles.title}>{task.subject}</Text>

                {/* Description */}
                <Text style={styles.label}>Description</Text>
                <Text style={styles.description}>
                    {task.description || 'No description provided.'}
                </Text>

                {/* Timeline Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Timeline</Text>
                    <View style={styles.row}>
                        <Ionicons name="calendar-outline" size={20} color="#888" />
                        <Text style={styles.rowText}>Start: {task.exp_start_date || 'N/A'}</Text>
                    </View>
                    <View style={styles.row}>
                        <Ionicons name="flag-outline" size={20} color="#888" />
                        <Text style={styles.rowText}>Due: {task.exp_end_date}</Text>
                    </View>
                    <View style={styles.row}>
                        <Ionicons name="time-outline" size={20} color="#888" />
                        <Text style={styles.rowText}>Est. Time: {task.expected_time || 0} Hrs</Text>
                    </View>
                </View>

                {/* Action Buttons */}
                <TouchableOpacity
                    style={[styles.completeButton, { backgroundColor: '#2E66E7', marginBottom: 15 }]}
                    onPress={() => navigation.navigate('ScheduleTask', { taskId: task.name, taskSubject: task.subject })}
                >
                    <Ionicons name="calendar-outline" size={24} color="#fff" />
                    <Text style={styles.buttonText}>Schedule Task</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.completeButton}>
                    <Ionicons name="checkmark-circle-outline" size={24} color="#fff" />
                    <Text style={styles.buttonText}>Mark as Completed</Text>
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1F2B',
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#1A1F2B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        color: '#FF6B6B',
        fontSize: 16,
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
    metaRow: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    badge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        marginRight: 10,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    title: {
        color: '#fff',
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 30,
        lineHeight: 36,
    },
    label: {
        color: '#888',
        fontSize: 14,
        marginBottom: 10,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    description: {
        color: '#ccc',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 30,
    },
    card: {
        backgroundColor: '#252A34',
        borderRadius: 15,
        padding: 20,
        marginBottom: 30,
    },
    cardTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    rowText: {
        color: '#ccc',
        fontSize: 15,
        marginLeft: 10,
    },
    completeButton: {
        backgroundColor: '#4CC2B3',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18,
        borderRadius: 15,
        marginBottom: 50,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    },
});

export default TaskDetailScreen;
