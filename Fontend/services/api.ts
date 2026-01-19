import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Use localhost for web, and 10.0.2.2 or machine IP for Android emulator depending on setup.
// For web (which is the focus here), localhost is fine.
const getBaseURL = () => {
    if (Platform.OS === 'web') {
        return 'http://localhost:4000/api';
    }
    // For mobile, you might need to use your machine's IP address
    // For Android emulator, use 10.0.2.2
    // For iOS simulator, use localhost
    return __DEV__ ? 'http://172.29.60.204:4000/api' : 'http://172.29.60.204:4000/api';
};

const BASE_URL = getBaseURL();

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000, // 10 seconds timeout
});

// Add response interceptor for debugging
api.interceptors.response.use(
    (response) => {
        console.log('API Response:', response.config.url, response.status);
        return response;
    },
    (error) => {
        console.error('API Error:', {
            url: error.config?.url,
            method: error.config?.method,
            status: error.response?.status,
            message: error.message,
            data: error.response?.data
        });
        return Promise.reject(error);
    }
);

// Add a request interceptor to include the token if it exists
api.interceptors.request.use(
    async (config) => {
        try {
            const token = await AsyncStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (error) {
            console.error('Error fetching token:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: (credentials: any) => api.post('/auth/login', credentials),
    register: (data: any) => api.post('/auth/register', data),
    getProfile: () => api.get('/auth/me'),
    updateProfile: (data: any) => api.put('/auth/me', data),
    listUsers: () => api.get('/auth/users'),
    deleteUser: (id: string) => api.delete(`/auth/users/${id}`),
};

export const productsAPI = {
    create: (data: any) => api.post('/products', data),
    getAll: async () => {
        const response = await api.get('/products');
        // Handle both array and object with products property
        if (Array.isArray(response.data)) {
            return { data: response.data };
        }
        return { data: response.data.products || [] };
    },
    getOne: async (id: string) => {
        const response = await api.get(`/products/${id}`);
        // Handle both direct product and object with product property
        if (response.data._id) {
            return { data: response.data };
        }
        return { data: response.data.product || response.data };
    },
    update: (id: string, data: any) => api.put(`/products/${id}`, data),
    delete: (id: string) => api.delete(`/products/${id}`),
};

export const ordersAPI = {
    create: (data: any) => api.post('/orders', data),
    getMyOrders: () => api.get('/orders/me'),
    getAllOrders: () => api.get('/orders'),
    delete: (id: string) => api.delete(`/orders/${id}`),
};

export default api;
