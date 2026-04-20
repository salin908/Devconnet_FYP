import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => {
        // Automatically toast success messages from mutative requests
        if (response.data && response.data.message && typeof response.data.message === 'string') {
             if (['post', 'put', 'delete', 'patch'].includes(response.config?.method?.toLowerCase())) {
                 window.dispatchEvent(new CustomEvent('api-toast', { 
                     detail: { type: 'success', message: response.data.message }
                 }));
             }
        }
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('user');
            window.location.href = '/login';
        }

        // Dispatch global error event
        let errorMessage = 'An error occurred. Please try again later.';
        if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
            if (error.response.data.errors && Array.isArray(error.response.data.errors)) {
                 const fields = error.response.data.errors.map(e => e.message || e.field).filter(Boolean).join(', ');
                 if (fields) errorMessage += `: ${fields}`;
            }
        } else if (error.message) {
            errorMessage = error.message;
        }

        const isProfileNotFound = error.config?.url?.includes('/profile') && error.response?.status === 404;
        const isAuthError = error.response?.status === 401;

        if (!isProfileNotFound && !isAuthError) {
            window.dispatchEvent(new CustomEvent('api-toast', { 
                detail: { type: 'error', message: errorMessage }
            }));
        }

        return Promise.reject(error);
    }
);

export default api;
