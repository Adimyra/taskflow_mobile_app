import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Image, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { fetchDashboardData } from '../utils/api';
import { useFocusEffect } from '@react-navigation/native';

const DashboardScreen = ({ navigation }: any) => {
    const [greeting, setGreeting] = useState('Good Morning');
    const [username, setUsername] = useState('User');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [tasks, setTasks] = useState<any[]>([]);
    const [stats, setStats] = useState({ remaining: 0, weeklyGoal: '0%' });

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const loadData = async () => {
        const user = await AsyncStorage.getItem('user_id');
        if (user) setUsername(user);

        const response = await fetchDashboardData();
        if (response.success) {
            setFullName(response.user.full_name || user);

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
                    completed: task.status === 'Completed'
                };
            });

            setTasks(formattedTasks);
            setStats({
                remaining: formattedTasks.length,
                weeklyGoal: '85%' // Placeholder for now
            });
        }
        setLoading(false);
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, []);

    const renderSummaryCard = (title: string, value: string, subtitle: string, icon: string, color: string) => (
        <View style={styles.summaryCard}>
            <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                <Ionicons name={icon} size={24} color={color} />
                <Text style={[styles.badgeText, { color: color }]}>{subtitle}</Text>
            </View>
            <Text style={styles.summaryValue}>{value}</Text>
            <Text style={styles.summaryTitle}>{title}</Text>
        </View>
    );

    const renderDeadlineCard = ({ item }: any) => (
        <View style={styles.deadlineCard}>
            <View style={styles.tagContainer}>
                <Text style={styles.tagText}>{item.category}</Text>
            </View>
            <Text style={styles.deadlineTitle} numberOfLines={2}>{item.title}</Text>
            <View style={styles.timeContainer}>
                <Ionicons name="time-outline" size={14} color="#FF6B6B" />
                <Text style={styles.timeText}>{item.when}</Text>
            </View>
        </View>
    );

    const renderTaskItem = ({ item }: any) => (
        <View style={styles.taskItem}>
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
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.profileContainer}>
                    <View style={styles.avatar}>
                        <Image
                            source={{ uri: 'https://ui-avatars.com/api/?name=' + (fullName || username) + '&background=random' }}
                            style={styles.avatarImage}
                        />
                    </View>
                    <View>
                        <Text style={styles.greeting}>{greeting},</Text>
                        <Text style={styles.username}>{fullName || username}</Text>
                    </View>
                </View>
                <TouchableOpacity>
                    <Ionicons name="notifications-outline" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
                }
            >
                {/* Summary Cards */}
                <View style={styles.summaryRow}>
                    {renderSummaryCard('Tasks Remaining', stats.remaining.toString(), 'Open Tasks', 'clipboard-outline', '#4CC2B3')}
                    {renderSummaryCard('Weekly Goal', stats.weeklyGoal, 'On Track', 'pie-chart-outline', '#2E66E7')}
                </View>

                {/* Upcoming Deadlines - Using same tasks for now */}
                {tasks.length > 0 && (
                    <>
                        <Text style={styles.sectionTitle}>Upcoming Deadlines</Text>
                        <FlatList
                            horizontal
                            data={tasks.slice(0, 5)}
                            renderItem={renderDeadlineCard}
                            keyExtractor={item => item.id}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.deadlinesList}
                        />
                    </>
                )}

                {/* My Tasks */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>My Tasks</Text>
                    <TouchableOpacity>
                        <Text style={styles.seeAll}>See all</Text>
                    </TouchableOpacity>
                </View>

                {tasks.length === 0 && !loading ? (
                    <Text style={{ color: '#888', textAlign: 'center', marginTop: 20 }}>No open tasks found.</Text>
                ) : (
                    tasks.map(task => (
                        <View key={task.id}>
                            {renderTaskItem({ item: task })}
                        </View>
                    ))
                )}

                <View style={{ height: 100 }} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1F2B',
        paddingTop: 50,
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    profileContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#333',
        marginRight: 15,
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    greeting: {
        color: '#888',
        fontSize: 14,
    },
    username: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    summaryCard: {
        backgroundColor: '#252A34',
        width: '48%',
        padding: 15,
        borderRadius: 15,
    },
    iconContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        padding: 5,
        borderRadius: 5,
        alignSelf: 'flex-start',
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 5,
    },
    summaryValue: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    summaryTitle: {
        color: '#888',
        fontSize: 12,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    deadlinesList: {
        paddingBottom: 20,
    },
    deadlineCard: {
        backgroundColor: '#252A34',
        width: 200,
        height: 120,
        padding: 15,
        borderRadius: 15,
        marginRight: 15,
        justifyContent: 'space-between',
    },
    tagContainer: {
        backgroundColor: '#383E48',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    tagText: {
        color: '#bbb',
        fontSize: 12,
    },
    deadlineTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    timeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    timeText: {
        color: '#FF6B6B',
        fontSize: 12,
        marginLeft: 5,
        fontWeight: 'bold',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    seeAll: {
        color: '#2E66E7',
        fontSize: 14,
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
        fontSize: 15,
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
});

export default DashboardScreen;
