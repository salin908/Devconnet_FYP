import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../api';

const ClientDashboard = () => {
    const { user, updateUser } = useAuth();
    const stats = { activeJobs: 0, totalSpent: 0, pendingApplications: 0 };
    const recentJobs = [];
    const isKycVerified = user?.kyc_status === 'verified' || user?.kyc_status === 'approved';

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const profileRes = await profileApi.getProfile();
                
                // Background sync: If admin approved KYC in background, update context without forcing logout
                if (profileRes.user && profileRes.user.kyc_status !== user.kyc_status) {
                    updateUser({ ...user, kyc_status: profileRes.user.kyc_status });
                }
            } catch (err) {
                console.error("Failed to fetch client dashboard data", err);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in-up">
                {/* Header */}
                <div className="pb-4 border-b border-slate-200">
                    <h1 className="text-4xl font-display font-bold text-slate-900 tracking-tight flex items-center">
                        Welcome back, <span className="text-gradient mx-2">{user?.username}!</span>
                        {isKycVerified && (
                            <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full shadow-sm flex items-center ml-2 border border-green-200 tracking-widest uppercase align-middle">
                                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                KYC Verified
                            </span>
                        )}
                    </h1>
                    <p className="text-lg text-slate-600 mt-2">Here's what's happening with your projects</p>
                </div>

                {/* KYC Warning */}
                {!isKycVerified && (
                    <div className={`border-l-4 p-5 rounded-r-xl shadow-sm ${
                        user?.kyc_status?.toLowerCase() === 'pending' ? 'bg-gradient-to-r from-amber-50 to-amber-100 border-amber-500' :
                        user?.kyc_status?.toLowerCase() === 'rejected' ? 'bg-gradient-to-r from-red-50 to-red-100 border-red-500' :
                        'bg-gradient-to-r from-orange-50 to-orange-100 border-orange-500'
                    }`}>
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className={`h-6 w-6 ${
                                    user?.kyc_status?.toLowerCase() === 'pending' ? 'text-amber-500' :
                                    user?.kyc_status?.toLowerCase() === 'rejected' ? 'text-red-500' :
                                    'text-orange-500'
                                }`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                            </div>
                            <div className="ml-4">
                                <p className={`${
                                    user?.kyc_status?.toLowerCase() === 'pending' ? 'text-amber-800' :
                                    user?.kyc_status?.toLowerCase() === 'rejected' ? 'text-red-800' :
                                    'text-orange-800'
                                }`}>
                                    {user?.kyc_status?.toLowerCase() === 'pending' ? (
                                        <><strong className="font-bold">Identity Under Review:</strong> Your KYC documents have been submitted and are securely processing (1-2 business days).</>
                                    ) : user?.kyc_status?.toLowerCase() === 'rejected' ? (
                                        <><strong className="font-bold">Identity Verification Failed:</strong> Your documents were rejected. Please click here to securely upload clear and correct documents.
                                        <Link to="/profile/kyc" className="inline-flex ml-3 px-3 py-1 bg-red-200 text-red-900 rounded-full font-semibold hover:bg-red-300 transition-colors">Resubmit &rarr;</Link></>
                                    ) : (
                                        <><strong className="font-bold">KYC Verification Required:</strong> You must complete KYC verification before posting job requests.
                                        <Link to="/profile/kyc" className="inline-flex ml-3 px-3 py-1 bg-orange-200 text-orange-900 rounded-full font-semibold hover:bg-orange-300 transition-colors">Complete KYC &rarr;</Link></>
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="card border-l-4 border-primary-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Active Jobs</p>
                                <p className="text-4xl font-display font-bold text-slate-900 mt-2">{stats.activeJobs}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/40 text-white transform hover:scale-110 transition-transform">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 001-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="card border-l-4 border-accent-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Spent</p>
                                <p className="text-4xl font-display font-bold text-slate-900 mt-2">NPR {Number(stats.totalSpent || 0).toFixed(2)}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-accent-400 to-accent-600 rounded-2xl flex items-center justify-center shadow-lg shadow-accent-500/40 text-white transform hover:scale-110 transition-transform">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="card border-l-4 border-indigo-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Apps</p>
                                <p className="text-4xl font-display font-bold text-slate-900 mt-2">{stats.pendingApplications}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/40 text-white transform hover:scale-110 transition-transform">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div>
                    <h2 className="text-2xl font-display font-bold text-slate-900 mb-6">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Link to="/developers" className="group flex items-center p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300">
                            <div className="w-12 h-12 rounded-xl bg-accent-50 flex items-center justify-center group-hover:bg-accent-100 transition-colors mr-4">
                                <svg className="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                            </div>
                            <span className="font-semibold text-slate-800 group-hover:text-accent-600 transition-colors">Find Developers</span>
                        </Link>
                        <Link to="/messages" className="group flex items-center p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300">
                            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-100 transition-colors mr-4">
                                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                            </div>
                            <span className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">View Messages</span>
                        </Link>
                    </div>
                </div>

                {/* Recent Jobs */}
                <div className="card">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                        <h2 className="text-2xl font-display font-bold text-slate-900">Recent Jobs</h2>
                        <Link to="/jobs/my-jobs" className="text-primary-600 hover:text-primary-700 font-semibold flex items-center hover:underline">View All &rarr;</Link>
                    </div>
                    {recentJobs.length > 0 ? (
                        <div className="space-y-4">
                            {recentJobs.map((job) => (
                                <Link key={job.id} to={`/jobs/${job.id}`} className="block p-5 border border-slate-200 rounded-xl hover:border-primary-400 hover:shadow-md hover:-translate-y-0.5 transition-all bg-slate-50/50">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-lg text-slate-900">{job.title}</h3>
                                            <p className="text-sm text-slate-600 mt-1 line-clamp-1">{job.description}</p>
                                        </div>
                                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm ${
                                            job.status === 'Open' ? 'bg-green-100 text-green-800' :
                                            job.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-800'
                                        }`}>{job.status}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 px-4 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                            <h3 className="text-lg font-medium text-slate-900">No active projects yet</h3>
                            <p className="mt-1 text-slate-500">Get started by browsing our talented developer pool and sending your first direct offer.</p>
                            <div className="mt-6">
                                <Link to="/developers" className="btn-primary">Browse Developers</Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ClientDashboard;
