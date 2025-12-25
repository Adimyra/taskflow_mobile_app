import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { fetchDashboardData } from '../utils/api';

const TaskScreen = ({ navigation }: any) => {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadTasks();
        }, [])
    );

    const loadTasks = async () => {
        const response = await fetchDashboardData();
        if (response.success) {
            // Map Adi Task fields to UI
            const formattedTasks = response.tasks.map((task: any) => {
                let formattedDate = 'No Date';
                if (task.exp_end_date) {
                    const parts = task.exp_end_date.split('-');
                    if (parts.length === 3) {
                        formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`; // YYYY-MM-DD -> DD-MM-YYYY
                    } else {
                        formattedDate = task.exp_end_date;
                    }
                }

                return {
                    id: task.name,
                    title: task.subject || 'Untitled Task',
                    category: task.priority || 'General',
                    when: formattedDate,
                    color: task.color || '#2E66E7',
                    status: task.status,
                    completed: task.status === 'Completed'
                };
            });
            setTasks(formattedTasks);
        }
        setLoading(false);
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadTasks();
        setRefreshing(false);
    }, []);

    const renderTaskItem = ({ item }: any) => (
        <TouchableOpacity
            style={styles.taskItem}
            onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
        >
            <TouchableOpacity style={styles.radioButton}>
                {item.completed && <View style={styles.radioButtonSelected} />}
            </TouchableOpacity>
            <View style={styles.taskContent}>
                <Text style={styles.taskTitle}>{item.title}</Text>
                <View style={styles.taskMeta}>
                    <View style={[styles.dot, { backgroundColor: item.color }]} />
                    <Text style={styles.taskSub}>{item.category} • {item.when}</Text>
                </View>
            </View>
            <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{item.status}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>All Tasks</Text>
            </View>

            <FlatList
                data={tasks}
                renderItem={renderTaskItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
                }
                ListEmptyComponent={
                    !loading ? (
                        <Text style={styles.emptyText}>No tasks found.</Text>
                    ) : null
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1F2B',
        paddingTop: 50,
    },
    header: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    emptyText: {
        color: '#888',
        textAlign: 'center',
        marginTop: 50,
    },
    taskItem: {
        backgroundColor: '#252A34',
        padding: 15,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    radioButton: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#444',
        marginRight: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioButtonSelected: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#2E66E7',
    },
    taskContent: {
        flex: 1,
    },
    taskTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 5,
    },
    taskMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    taskSub: {
        color: '#888',
        fontSize: 12,
    },
    statusBadge: {
        backgroundColor: '#333',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
        marginLeft: 10,
    },
    statusText: {
        color: '#bbb',
        fontSize: 10,
    },
});

export default TaskScreen;
