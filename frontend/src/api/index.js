import api from './axios';

export const authApi = {
    // Register new user
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    // Verify registration OTP
    verifyOTP: async (otpData) => {
        const response = await api.post('/auth/verify-register-otp', otpData);
        return response.data;
    },

    // Login
    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },

    // Verify login OTP
    verifyLoginOTP: async (otpData) => {
        const response = await api.post('/auth/verify-login-otp', otpData);
        return response.data;
    },

    // Resend OTP
    resendOTP: async (data) => {
        const response = await api.post('/auth/resend-otp', data);
        return response.data;
    },

    // Forgot password
    forgotPassword: async (email) => {
        const response = await api.post('/auth/forgot-password', { email });
        return response.data;
    },

    // Verify forgot password OTP
    verifyForgotPasswordOTP: async (otpData) => {
        const response = await api.post('/auth/verify-forgot-password-otp', otpData);
        return response.data;
    },
};

export const profileApi = {
    // Get current user profile
    getProfile: async () => {
        const response = await api.get('/profile');
        return response.data;
    },

    // Update profile
    updateProfile: async (profileData) => {
        const response = await api.put('/profile', profileData);
        return response.data;
    },

    // Get public profile
    getPublicProfile: async (userId) => {
        const response = await api.get(`/profile/user/${userId}`);
        return response.data;
    },
};

export const kycApi = {
    // Submit KYC safely through Multipart packets instead of generic JSON payloads
    submitKYC: async (formData) => {
        const response = await api.post('/kyc/submit', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Get KYC status
    getKYCStatus: async () => {
        const response = await api.get('/kyc/status');
        return response.data;
    },
};

export const ratingApi = {
    // Create rating
    createRating: async (ratingData) => {
        const response = await api.post('/ratings', ratingData);
        return response.data;
    },

    // Get ratings for user
    getRatingsForUser: async (userId, role) => {
        const response = await api.get(`/ratings/${userId}`, { params: { role } });
        return response.data;
    },

    // Get average rating
    getAverageRating: async (userId, role) => {
        const response = await api.get(`/ratings/${userId}`, { params: { role } });
        return { average: response.data.averageRating };
    },
};

export const messageApi = {
    // Send a message
    sendMessage: async (messageData) => {
        const response = await api.post('/messages/send', messageData);
        return response.data;
    },

    // Get recent conversations
    getRecentConversations: async () => {
        const response = await api.get('/messages/recent');
        return response.data;
    },

    // Get conversation history with specific user
    getConversationHistory: async (userId) => {
        const response = await api.get(`/messages/history/${userId}`);
        return response.data;
    },

    // Mark messages as read
    markAsRead: async (senderId) => {
        const response = await api.put(`/messages/read/${senderId}`);
        return response.data;
    }
};

export const jobApi = {
    // Get user's jobs
    getMyJobs: async () => {
        const response = await api.get('/jobs/my');
        return response.data;
    },

    // Get specific job by ID
    getJobById: async (jobId) => {
        const response = await api.get(`/jobs/${jobId}`);
        return response.data;
    },

    // Create job (can include optional target_developer_id)
    createJob: async (jobData) => {
        const response = await api.post('/jobs', jobData);
        return response.data;
    },

    // Accept job
    acceptJob: async (jobId, finalBudget) => {
        const response = await api.put(`/jobs/${jobId}/accept`, { finalBudget });
        return response.data;
    },

    // Reject job
    rejectJob: async (jobId) => {
        const response = await api.put(`/jobs/${jobId}/reject`);
        return response.data;
    },

    // Update Budget (Client only)
    updateBudget: async (jobId, budget) => {
        const response = await api.put(`/jobs/${jobId}/budget`, { budget });
        return response.data;
    },

    // Mark job as completed by dev (Developer only)
    developerComplete: async (jobId) => {
        const response = await api.put(`/jobs/${jobId}/complete-developer`);
        return response.data;
    },

    // Confirm job completion (Client only)
    confirmCompletion: async (jobId) => {
        const response = await api.put(`/jobs/${jobId}/confirm`);
        return response.data;
    }
};

export const skillApi = {
    // Get available technologies
    getTechnologies: async () => {
        const response = await api.get('/skill-tests/technologies');
        return response.data;
    },

    getTestQuestions: async (technology) => {
        const response = await api.get(`/skill-tests/questions/${technology}`);
        return response.data;
    },

    // Submit test answers
    submitTest: async (data) => {
        const response = await api.post('/skill-tests/submit', data);
        return response.data;
    },

    // Get user test results
    getResults: async () => {
        const response = await api.get('/skill-tests/my-results');
        return response.data;
    }
};

export { paymentApi } from './paymentApi';
export { adminApi } from './adminApi';
