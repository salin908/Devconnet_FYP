import React from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';

const ComingSoon = () => {
    return (
        <DashboardLayout>
            <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in-up text-center px-4">
                <div className="w-24 h-24 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-primary-500/20">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h1 className="text-4xl font-display font-bold text-slate-900 mb-4">Coming Soon</h1>
                <p className="text-xl text-slate-600 max-w-lg mb-8">
                    We're working hard to bring you this feature. It will be available in an upcoming update!
                </p>
                <button 
                    onClick={() => window.history.back()}
                    className="btn-primary"
                >
                    &larr; Go Back
                </button>
            </div>
        </DashboardLayout>
    );
};

export default ComingSoon;
