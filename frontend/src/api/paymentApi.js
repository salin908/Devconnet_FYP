import api from './axios';

export const paymentApi = {
    // Initiate eSewa payment for a job
    initiatePayment: async (jobId) => {
        const response = await api.post('/payments/initiate', { job_id: jobId });
        return response.data;
    },

    // Verify eSewa payment
    verifyPayment: async (paymentData) => {
        const response = await api.get('/payments/verify', { params: paymentData });
        return response.data;
    },

    // Get payment history
    getPaymentHistory: async () => {
        const response = await api.get('/payments/history');
        return response.data;
    }
};
