import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { fetchDashboardData, fetchSchedules } from '../utils/api';

const DayPlannerScreen = ({ navigation }: any) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [tasks, setTasks] = useState<any[]>([]); // All tasks for lookup
    const [schedules, setSchedules] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [dateStrip, setDateStrip] = useState<Date[]>([]);

    // Initialize Date Strip (Today + 14 days)
    useEffect(() => {
        const dates = [];
        const today = new Date();
        for (let i = 0; i < 14; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            dates.push(date);
        }
        setDateStrip(dates);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const loadData = async () => {
        setLoading(true);
        const [dashRes, schedRes] = await Promise.all([
            fetchDashboardData(),
            fetchSchedules()
        ]);

        if (dashRes.success) {
            setTasks(dashRes.tasks);
        }
        if (schedRes.success) {
            setSchedules(schedRes.data);
        }
        setLoading(false);
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, []);

    // Filter items for selected date
    const getItemsForSelectedDate = () => {
        const selectedDateStr = selectedDate.toISOString().split('T')[0];

        // 1. Scheduled Tasks (Dak Schedule)
        const dailySchedules = schedules.filter((s: any) => s.schedule_date === selectedDateStr);

        const mappedSchedules = dailySchedules.map((s: any) => {
            // Find task details
            const taskDetails = tasks.find((t: any) => t.name === s.task) || {};
            return {
                id: s.name,
                taskId: s.task,
                type: 'schedule',
                title: taskDetails.subject || 'Scheduled Task',
                time: `${s.start_time?.substring(0, 5)} - ${s.end_time?.substring(0, 5)}`,
                color: taskDetails.color || '#4CC2B3', // Teal for schedules
                status: 'Scheduled'
            };
        });

        // 2. Due Tasks (Optional: Can keep them or hide them. User asked for "scheduled task", assuming they mean the new ones)
        // Let's show Due Tasks at the bottom if not scheduled? 
        // For now, let's just show the Scheduled ones as primary request, and maybe Due ones as "Due today"

        // Let's mix them or just show schedules? 
        // User request: "on day planner screen the scheduled task should appear"
        // I will prioritize mappedSchedules.

        return mappedSchedules;
    };

    const renderDateItem = ({ item }: { item: Date }) => {
        const isSelected = item.toDateString() === selectedDate.toDateString();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        return (
            <TouchableOpacity
                style={[styles.dateItem, isSelected && styles.dateItemSelected]}
                onPress={() => setSelectedDate(item)}
            >
                <Text style={[styles.dateDay, isSelected && styles.dateTextSelected]}>
                    {days[item.getDay()]}
                </Text>
                <Text style={[styles.dateNumber, isSelected && styles.dateTextSelected]}>
                    {item.getDate()}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderTaskItem = ({ item }: any) => {
        return (
            <TouchableOpacity
                style={styles.taskCard}
                onPress={() => navigation.navigate('TaskDetail', { taskId: item.taskId })}
            >
                <View style={[styles.priorityLine, { backgroundColor: item.color }]} />
                <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <View style={styles.cardRow}>
                        <Ionicons name="time-outline" size={16} color="#888" />
                        <Text style={styles.cardMeta}> {item.time}</Text>
                    </View>
                </View>
                <View style={styles.statusChip}>
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    const filteredItems = getItemsForSelectedDate();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Day Planner</Text>
                <Text style={styles.headerDate}>{selectedDate.toDateString()}</Text>
            </View>

            {/* Date Strip */}
            <View style={styles.dateStripContainer}>
                <FlatList
                    data={dateStrip}
                    renderItem={renderDateItem}
                    keyExtractor={item => item.toISOString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.dateStripContent}
                />
            </View>

            {/* Task List */}
            <View style={styles.listContainer}>
                <Text style={styles.sectionTitle}>Schedule ({filteredItems.length})</Text>
                <FlatList
                    data={filteredItems}
                    renderItem={renderTaskItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.taskListContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Ionicons name="calendar-outline" size={50} color="#444" />
                            <Text style={styles.emptyText}>No tasks scheduled for today.</Text>
                        </View>
                    }
                />
            </View>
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
        fontSize: 28,
        fontWeight: 'bold',
    },
    headerDate: {
        color: '#888',
        fontSize: 16,
        marginTop: 5,
    },
    dateStripContainer: {
        marginBottom: 20,
    },
    dateStripContent: {
        paddingHorizontal: 15,
    },
    dateItem: {
        width: 60,
        height: 80,
        backgroundColor: '#252A34',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 5,
    },
    dateItemSelected: {
        backgroundColor: '#2E66E7',
    },
    dateDay: {
        color: '#888',
        fontSize: 14,
        marginBottom: 5,
    },
    dateNumber: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    dateTextSelected: {
        color: '#fff',
    },
    listContainer: {
        flex: 1,
        backgroundColor: '#1A1F2B', // Or slightly different shade
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        marginTop: 10,
    },
    taskListContent: {
        paddingBottom: 100,
    },
    taskCard: {
        backgroundColor: '#252A34',
        borderRadius: 15,
        marginBottom: 15,
        flexDirection: 'row',
        overflow: 'hidden',
        alignItems: 'center',
        paddingRight: 15,
    },
    priorityLine: {
        width: 5,
        height: '100%',
    },
    cardContent: {
        flex: 1,
        padding: 15,
    },
    cardTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 5,
    },
    cardRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardMeta: {
        color: '#888',
        fontSize: 12,
        marginLeft: 5,
    },
    statusChip: {
        backgroundColor: '#333',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    statusText: {
        color: '#bbb',
        fontSize: 10,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: '#fff',
        fontSize: 16,
        marginTop: 10,
        fontWeight: 'bold',
    },
    emptySubText: {
        color: '#666',
        marginTop: 5,
    },
});

export default DayPlannerScreen;
