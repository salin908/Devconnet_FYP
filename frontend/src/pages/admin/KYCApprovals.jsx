import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminApi } from '../../api';
import { useToast } from '../../context/ToastContext';

const KYCApprovals = () => {
    const { success, error: toastError } = useToast();
    const [kycs, setKycs] = useState([]);
    const [loading, setLoading] = useState(true);
    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

    useEffect(() => {
        fetchPendingKYCs();
    }, []);

    const fetchPendingKYCs = async () => {
        try {
            const response = await adminApi.getPendingKYCs();
            setKycs(response.kycs || []);
        } catch (error) {
            console.error('Failed to fetch pending KYCs:', error);
            toastError('Failed to load pending KYC applications');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await adminApi.approveKYC(id);
            success('KYC Approved Successfully! User is now fully verified.');
            setKycs(kycs.filter(k => k.id !== id));
        } catch (error) {
            toastError(error.response?.data?.message || 'Failed to approve KYC');
        }
    };

    const handleReject = async (id) => {
        const reason = window.prompt("Enter rejection reason (optional):");
        if (reason === null) return; // User cancelled prompt

        try {
            await adminApi.rejectKYC(id, reason);
            success('KYC Rejected. User has been temporarily notified.');
            setKycs(kycs.filter(k => k.id !== id));
        } catch (error) {
            toastError(error.response?.data?.message || 'Failed to reject KYC');
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
                <div className="flex justify-between items-center mb-6 border-b border-slate-200 pb-4">
                    <div>
                        <h1 className="text-3xl font-display font-bold text-slate-900">Photographic KYC Moderation</h1>
                        <p className="text-sm text-slate-500 mt-1">Review securely uploaded identity documents submitted by platform users.</p>
                    </div>
                    <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-lg font-bold text-sm">
                        {kycs.length} Pending Approvals
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center h-64 items-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-600 drop-shadow-md"></div>
                    </div>
                ) : kycs.length > 0 ? (
                    <div className="grid grid-cols-1 gap-8">
                        {kycs.map((kyc) => (
                            <div key={kyc.id} className="card border-t-4 border-indigo-500 shadow-xl overflow-hidden">
                                <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900">User ID: <span className="text-indigo-600">#{kyc.user_id}</span></h3>
                                        <p className="text-xs text-slate-500 mt-1">Submitted on: {new Date(kyc.created_at).toLocaleString()}</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button 
                                            onClick={() => handleReject(kyc.id)}
                                            className="px-6 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 font-bold rounded-lg transition-colors text-sm"
                                        >
                                            Reject & Request New
                                        </button>
                                        <button 
                                            onClick={() => handleApprove(kyc.id)}
                                            className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors shadow-sm text-sm"
                                        >
                                            Approve Identity
                                        </button>
                                    </div>
                                </div>
                                <div className="p-6 bg-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="flex flex-col space-y-2">
                                        <span className="text-xs font-bold text-slate-600 uppercase text-center bg-white py-1 rounded shadow-sm">Front of ID Document</span>
                                        <img 
                                            src={`${baseUrl}${kyc.citizenship_front_path}`} 
                                            alt="Citizenship Front" 
                                            className="w-full h-48 object-cover rounded-xl border-4 border-white shadow-md hover:scale-105 transition cursor-pointer"
                                            onClick={() => window.open(`${baseUrl}${kyc.citizenship_front_path}`, '_blank')}
                                        />
                                    </div>
                                    <div className="flex flex-col space-y-2">
                                        <span className="text-xs font-bold text-slate-600 uppercase text-center bg-white py-1 rounded shadow-sm">Back of ID Document</span>
                                        <img 
                                            src={`${baseUrl}${kyc.citizenship_back_path}`} 
                                            alt="Citizenship Back" 
                                            className="w-full h-48 object-cover rounded-xl border-4 border-white shadow-md hover:scale-105 transition cursor-pointer"
                                            onClick={() => window.open(`${baseUrl}${kyc.citizenship_back_path}`, '_blank')}
                                        />
                                    </div>
                                    <div className="flex flex-col space-y-2">
                                        <span className="text-xs font-bold text-slate-600 uppercase text-center bg-white py-1 rounded shadow-sm">Passport Face Photo</span>
                                        <img 
                                            src={`${baseUrl}${kyc.passport_photo_path}`} 
                                            alt="Passport size" 
                                            className="w-full h-48 object-cover object-top rounded-xl border-4 border-white shadow-md hover:scale-105 transition cursor-pointer"
                                            onClick={() => window.open(`${baseUrl}${kyc.passport_photo_path}`, '_blank')}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="card text-center py-16">
                        <svg className="mx-auto h-16 w-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                        <h3 className="text-xl font-bold text-slate-700">Inbox Zero</h3>
                        <p className="text-slate-500 mt-2">There are currently no active photographic KYC verification requests pending review.</p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default KYCApprovals;
