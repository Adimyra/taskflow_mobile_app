import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const getBaseUrl = async () => {
    return await AsyncStorage.getItem('server_url');
};

export const validateServerUrl = async (url: string) => {
    try {
        let formattedUrl = url.trim();
        if (!formattedUrl.startsWith('http')) {
            formattedUrl = 'https://' + formattedUrl;
        }
        if (formattedUrl.endsWith('/')) {
            formattedUrl = formattedUrl.slice(0, -1);
        }

        const response = await axios.get(`${formattedUrl}/api/method/ping`, { timeout: 5000 });

        if (response.status === 200) {
            return { success: true, url: formattedUrl };
        } else {
            return { success: false, error: 'Server returned unexpected status' };
        }
    } catch (error: any) {
        return { success: false, error: error.message };
    }
};

export const validateSession = async () => {
    try {
        const client = await createApiClient();
        if (!client) return false;

        const response = await client.get('/api/method/frappe.auth.get_logged_user');
        if (response.status === 200 && response.data.message) {
            // Frappe returns 'Guest' if not logged in
            return response.data.message !== 'Guest';
        }
        return false;
    } catch (error) {
        return false;
    }
};

export const createApiClient = async () => {
    const baseURL = await getBaseUrl();
    if (!baseURL) return null;

    return axios.create({
        baseURL,
        timeout: 10000,
        withCredentials: true, // Important for cookies
    });
};

export const login = async (data: any) => {
    try {
        const client = await createApiClient();
        if (!client) throw new Error('Client not initialized');

        const response = await client.post('/api/method/login', {
            usr: data.username,
            pwd: data.password,
        });

        if (response.status === 200) {
            await AsyncStorage.setItem('user_id', data.username); // Simple session marker
            return { success: true, message: response.data.message };
        } else {
            return { success: false, error: 'Login failed' };
        }
    } catch (error: any) {
        return { success: false, error: error.message || 'Login failed' };
    }
};

export const logout = async () => {
    try {
        const client = await createApiClient();
        if (client) {
            await client.get('/api/method/logout');
        }
        await AsyncStorage.removeItem('user_id');
        return { success: true };
    } catch (error) {
        return { success: false };
    }
};

export const getLoggedInUser = async () => {
    return await AsyncStorage.getItem('user_id');
};

export const fetchDashboardData = async () => {
    try {
        const client = await createApiClient();
        if (!client) return { success: false, error: 'Client not initialized' };

        const userId = await AsyncStorage.getItem('user_id');
        if (!userId) return { success: false, error: 'User not logged in' };

        // 1. Fetch User Details
        const userPromise = client.get(`/api/resource/User/${encodeURIComponent(userId)}`);

        // 2. Fetch Open Tasks
        // Fields: name, subject, exp_end_date, status, priority, color
        const tasksPromise = client.get('/api/resource/Task', {
            params: {
                fields: '["name", "subject", "exp_end_date", "status", "priority", "color"]',
                filters: '[["status", "=", "Open"]]',
                limit_page_length: 10,
                order_by: 'exp_end_date asc'
            }
        });

        const [userRes, tasksRes] = await Promise.all([userPromise, tasksPromise]);

        return {
            success: true,
            user: userRes.data.data,
            tasks: tasksRes.data.data
        };
    } catch (error: any) {
        console.error('Fetch Error:', error);
        return { success: false, error: error.message };
    }
};

export const createTask = async (taskData: any) => {
    try {
        const client = await createApiClient();
        if (!client) return { success: false, error: 'Client not initialized' };

        // Convert DD-MM-YYYY to YYYY-MM-DD
        const formatDate = (dateStr: string) => {
            if (!dateStr || !dateStr.includes('-')) return dateStr;
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                // Return YYYY-MM-DD
                return `${parts[2]}-${parts[1]}-${parts[0]}`;
            }
            return dateStr;
        };

        const payload = {
            subject: taskData.subject,
            description: taskData.description,
            exp_start_date: formatDate(taskData.startDate), // Use exp_start_date for standard Task
            exp_end_date: formatDate(taskData.endDate),     // Use exp_end_date for standard Task
            expected_time: parseFloat(taskData.expectedTime) || 0, // Add expected_time (Float)
            priority: taskData.priority,
            status: taskData.status || 'Open'
        };

        const response = await client.post('/api/resource/Task', payload);

        if (response.status === 200) {
            return { success: true, data: response.data.data };
        } else {
            return { success: false, error: 'Failed to create task' };
        }
    } catch (error: any) {
        console.error('Create Task Error:', error);
        return { success: false, error: error.message || 'Failed to create task' };
    }
};

export const getTaskDetails = async (taskId: string) => {
    try {
        const client = await createApiClient();
        if (!client) return { success: false, error: 'Client not initialized' };

        const response = await client.get(`/api/resource/Task/${taskId}`);

        if (response.status === 200) {
            return { success: true, data: response.data.data };
        } else {
            return { success: false, error: 'Failed to fetch task details' };
        }
    } catch (error: any) {
        return { success: false, error: error.message };
    }
};

export const scheduleTask = async (scheduleData: any) => {
    try {
        const client = await createApiClient();
        if (!client) return { success: false, error: 'Client not initialized' };

        // Convert DD-MM-YYYY to YYYY-MM-DD for API
        const formatDate = (dateStr: string) => {
            if (!dateStr || !dateStr.includes('-')) return dateStr;
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                return `${parts[2]}-${parts[1]}-${parts[0]}`;
            }
            return dateStr;
        };

        const payload = {
            task: scheduleData.taskId,
            schedule_date: formatDate(scheduleData.date), // Changing 'date' to 'schedule_date'
            start_time: scheduleData.startTime,
            end_time: scheduleData.endTime
        };

        const response = await client.post('/api/resource/Dak Schedule', payload);

        if (response.status === 200) {
            return { success: true, data: response.data.data };
        } else {
            return { success: false, error: 'Failed to schedule task' };
        }
    } catch (error: any) {
        console.error('Schedule Error:', error);
        return { success: false, error: error.message || 'Failed to schedule task' };
    }
};

export const fetchSchedules = async () => {
    try {
        const client = await createApiClient();
        if (!client) return { success: false, error: 'Client not initialized' };

        // Fetch schedules (future or recent)
        // Adjust fields based on what confirmed: schedule_date, start_time, end_time, task
        const response = await client.get('/api/resource/Dak Schedule', {
            params: {
                fields: '["name", "task", "schedule_date", "start_time", "end_time"]',
                limit_page_length: 50,
                order_by: 'schedule_date asc'
            }
        });

        if (response.status === 200) {
            return { success: true, data: response.data.data };
        } else {
            return { success: false, error: 'Failed to fetch schedules' };
        }
    } catch (error: any) {
        console.error('Fetch Schedules Error:', error);
        return { success: false, error: error.message };
    }
};
