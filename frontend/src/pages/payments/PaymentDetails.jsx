import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { paymentApi, jobApi } from '../../api'; // Add 'jobApi' import. Wait, it is exported from index.js? No, I will import it.
import api from '../../api/axios'; // Or just use api call for job
import { useAuth } from '../../context/AuthContext';
import ESewaButton from '../../components/payments/ESewaButton';

const PaymentDetails = () => {
    const { id } = useParams(); // This is the jobId
    const navigate = useNavigate();
    const { user } = useAuth();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJobDetails();
    }, [id]);

    const fetchJobDetails = async () => {
        try {
            // We need to fetch job details. The backend has getMyJobs or getAllJobs.
            // But we don't have getJobById in jobApi yet. Let's trace back.
            // Let's use standard axios relative url:
            const response = await api.get(`/jobs/${id}`);
            setJob(response.data.job || response.data);
        } catch (error) {
            console.error('Failed to fetch job details:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </DashboardLayout>
        );
    }

    if (!job) {
        return (
            <DashboardLayout>
                <div className="max-w-4xl mx-auto text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900">Payment Job Details not found</h2>
                    <button onClick={() => navigate('/jobs/my-jobs')} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md">
                        Back to My Jobs
                    </button>
                </div>
            </DashboardLayout>
        );
    }

    const isClient = user?.role?.toLowerCase() === 'client';
    const canPay = isClient && (job.status === 'accepted' || job.status === 'in_progress') && job.payment_status !== 'paid_escrow';

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigate('/jobs/my-jobs')}
                        className="text-indigo-600 hover:text-indigo-700 flex items-center font-medium"
                    >
                        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to My Jobs
                    </button>
                </div>

                {/* Job Payment Details Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h1 className="text-2xl font-bold text-slate-800 mb-6">Payment Checkout</h1>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-500 mb-1">Job ID</label>
                            <p className="text-slate-900 font-mono">#{job.id}</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-500 mb-1">Agreed Budget</label>
                            <p className="text-2xl font-bold text-slate-900">NPR {job.budget}</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-500 mb-1">Job Title</label>
                            <p className="text-slate-900 font-medium">{job.title || 'N/A'}</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-500 mb-1">Payment Status</label>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                job.payment_status === 'paid_escrow' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                                {job.payment_status || 'Unpaid'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* eSewa Payment Section */}
                {canPay && (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-xl font-bold text-slate-800 mb-4">Pay via eSewa</h2>
                        <p className="text-slate-600 mb-6">
                            This job proposal is accepted. You can now securely proceed with the payment using eSewa. Funds will be held in escrow until job completion.
                        </p>
                        <ESewaButton
                            amount={job.budget}
                            paymentId={job.id} // Sending jobId as paymentId
                            jobTitle={job.title}
                        />
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default PaymentDetails;

