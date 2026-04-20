import React from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';

const ESewaFailure = () => {
    const navigate = useNavigate();

    return (
        <DashboardLayout>
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-md w-full">
                    <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Payment Failed</h2>
                    <p className="text-slate-600 mb-8">
                        The eSewa transaction could not be completed or was cancelled. No funds were deducted from your account.
                    </p>
                    <div className="space-y-3">
                        <button 
                            onClick={() => navigate('/jobs/my-jobs')}
                            className="w-full btn-primary py-3"
                        >
                            Try Again from My Jobs
                        </button>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ESewaFailure;
