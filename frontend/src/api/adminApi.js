import api from './axios';

export const adminApi = {
    // Get all users
    getAllUsers: async () => {
        const response = await api.get('/admin/users');
        return response.data;
    },

    // Suspend user
    suspendUser: async (userId) => {
        const response = await api.put(`/admin/users/${userId}/suspend`);
        return response.data;
    },

    // Activate user
    activateUser: async (userId) => {
        const response = await api.put(`/admin/users/${userId}/activate`);
        return response.data;
    },

    // Get pending KYC approvals
    getPendingKYCs: async () => {
        const response = await api.get('/admin/kyc/pending');
        return response.data;
    },

    // Approve KYC
    approveKYC: async (kycId) => {
        const response = await api.put(`/admin/kyc/${kycId}/approve`);
        return response.data;
    },

    // Reject KYC
    rejectKYC: async (kycId, admin_notes) => {
        const response = await api.put(`/admin/kyc/${kycId}/reject`, { admin_notes });
        return response.data;
    },

    // Get pending payment releases (Escrow waiting for admin)
    getPendingPayments: async () => {
        const response = await api.get('/admin/payments/pending');
        return response.data;
    },

    // Release Escrow Payment manually to developer
    releasePayment: async (paymentId) => {
        const response = await api.put(`/admin/payments/${paymentId}/release`);
        return response.data;
    },

    // Job Monitoring Management
    getAllJobs: async () => {
        const response = await api.get('/admin/jobs');
        return response.data;
    },

    cancelJob: async (jobId) => {
        const response = await api.put(`/admin/jobs/${jobId}/cancel`);
        return response.data;
    }
};
