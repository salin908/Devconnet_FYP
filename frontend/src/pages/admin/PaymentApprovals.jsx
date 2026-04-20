import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminApi } from '../../api';
import { useToast } from '../../context/ToastContext';

const PaymentApprovals = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const { success, error: toastError } = useToast();
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        fetchPendingPayments();
    }, []);

    const fetchPendingPayments = async () => {
        try {
            const data = await adminApi.getPendingPayments();
            setPayments(data.payments || []);
        } catch (error) {
            console.error('Failed to fetch pending payments:', error);
            toastError('Failed to load pending escrow payments.');
        } finally {
            setLoading(false);
        }
    };

    const handleRelease = async (paymentId) => {
        setProcessingId(paymentId);
        try {
            await adminApi.releasePayment(paymentId);
            success('Funds have been officially released to the developer.');
            setPayments(prev => prev.filter(p => p.id !== paymentId));
        } catch (error) {
            toastError(error.response?.data?.message || 'Failed to release funds.');
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Payment Approvals</h1>
                
                {loading ? (
                    <div className="flex justify-center p-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : payments.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No Pending Releases</h3>
                        <p className="mt-1 text-sm text-gray-500">All authorized escrow payments have been processed.</p>
                    </div>
                ) : (
                    <div className="bg-white shadow overflow-hidden sm:rounded-md">
                        <ul className="divide-y divide-gray-200">
                            {payments.map((payment) => (
                                <li key={payment.id}>
                                    <div className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center justify-between">
                                            <div className="flex flex-col">
                                                <p className="text-sm font-bold text-indigo-600 truncate">
                                                    Job #{payment.job_id} - {payment.job?.title || 'Unknown Job'}
                                                </p>
                                                <div className="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                                                    <p>
                                                        <span className="font-semibold text-gray-700">Client: </span>
                                                        {payment.payer?.username || 'Unknown'}
                                                    </p>
                                                    <p>
                                                        <span className="font-semibold text-gray-700">Developer: </span>
                                                        {payment.payee?.username || 'Unknown'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <div className="text-xl font-extrabold text-gray-900 mb-2">
                                                    NPR {parseFloat(payment.amount).toFixed(2)}
                                                </div>
                                                {payment.job?.confirmed_by_client ? (
                                                    <button
                                                        onClick={() => handleRelease(payment.id)}
                                                        disabled={processingId === payment.id}
                                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-bold rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        {processingId === payment.id ? 'Releasing...' : 'Release Funds'}
                                                    </button>
                                                ) : (
                                                    <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                                                        Waiting for Client Confirmation
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default PaymentApprovals;
