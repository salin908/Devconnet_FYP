import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { jobApi, profileApi } from '../../api';
import { useToast } from '../../context/ToastContext';

const DeveloperDashboard = () => {
    const { user } = useAuth();
    const { success, error: toastError } = useToast();
    const [myJobs, setMyJobs] = useState([]);
    const [kycStatus, setKycStatus] = useState('Pending');
    const [testScore, setTestScore] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const profileRes = await profileApi.getProfile();
                if (profileRes?.profile) {
                    setKycStatus(profileRes.profile.user?.kyc_status || 'Pending');
                    if (profileRes.profile.skillTestScores && profileRes.profile.skillTestScores.length > 0) {
                        const passedAny = profileRes.profile.skillTestScores.some(t => t.passed);
                        if (passedAny) setTestScore(100); // 100 means passed, clears warning
                    }
                }
            } catch (error) {
                // Ignore 404 if profile doesn't exist yet
                if (error.response?.status !== 404) {
                    console.error('Failed to fetch profile data', error);
                }
            }

            try {
                const jobsRes = await jobApi.getMyJobs();
                setMyJobs(jobsRes.jobs || []);
            } catch (error) {
                console.error('Failed to fetch dashboard jobs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const activeJobs = myJobs.filter(j => j.status === 'in_progress').length;
    let earned = 0;
    myJobs.filter(j => j.payment_status === 'released' || j.status === 'completed').forEach(j => {
        earned += parseFloat(j.budget || 0);
    });

    const pendingOffers = myJobs.filter(j => j.status === 'pending_acceptance');

    const handleAcceptOffer = async (e, jobId) => {
        e.preventDefault();
        try {
            await jobApi.acceptJob(jobId);
            success('Offer accepted! You can now start working.');
            setMyJobs(prev => prev.map(job => job.id === jobId ? { ...job, status: 'in_progress' } : job));
        } catch (err) {
            toastError(err.response?.data?.message || 'Failed to accept offer');
        }
    };

    const handleDeclineOffer = async (e, jobId) => {
        e.preventDefault();
        try {
            await jobApi.rejectJob(jobId);
            success('Offer declined successfully');
            setMyJobs(prev => prev.filter(job => job.id !== jobId));
        } catch (err) {
            toastError(err.response?.data?.message || 'Failed to decline offer');
        }
    };

    const stats = { activeJobs, totalEarnings: earned, averageRating: 5.0 }; // Mock rating for now

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in-up">
                {/* Header */}
                <div className="pb-4 border-b border-slate-200">
                    <h1 className="text-4xl font-display font-bold text-slate-900 tracking-tight flex items-center">
                        Welcome back, <span className="text-gradient mx-2">{user?.username}!</span>
                        {kycStatus?.toLowerCase() === 'verified' && (
                            <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full shadow-sm flex items-center ml-2 border border-green-200 tracking-widest uppercase">
                                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                KYC Verified
                            </span>
                        )}
                    </h1>
                    <p className="text-lg text-slate-600 mt-2">Manage your active projects and respond to direct offers.</p>
                </div>

                {/* Warnings */}
                <div className="space-y-4">
                    {testScore === null && !loading && (
                        <div className="bg-gradient-to-r from-amber-50 to-amber-100 border-l-4 border-amber-500 p-5 rounded-r-xl shadow-sm">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className="h-6 w-6 text-amber-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-amber-800">
                                        <strong className="font-bold">Skill Test Required:</strong> Complete the assessment to activate your profile.
                                        <Link to="/developer/skill-test" className="inline-flex ml-3 px-3 py-1 bg-amber-200 text-amber-900 rounded-full font-semibold hover:bg-amber-300 transition-colors">Take Test &rarr;</Link>
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {kycStatus?.toLowerCase() !== 'verified' && !loading && (
                        <div className={`border-l-4 p-5 rounded-r-xl shadow-sm ${
                            kycStatus?.toLowerCase() === 'pending' ? 'bg-gradient-to-r from-amber-50 to-amber-100 border-amber-500' :
                            kycStatus?.toLowerCase() === 'rejected' ? 'bg-gradient-to-r from-red-50 to-red-100 border-red-500' :
                            'bg-gradient-to-r from-orange-50 to-orange-100 border-orange-500'
                        }`}>
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className={`h-6 w-6 ${
                                        kycStatus?.toLowerCase() === 'pending' ? 'text-amber-500' :
                                        kycStatus?.toLowerCase() === 'rejected' ? 'text-red-500' :
                                        'text-orange-500'
                                    }`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                </div>
                                <div className="ml-4">
                                    <p className={`${
                                        kycStatus?.toLowerCase() === 'pending' ? 'text-amber-800' :
                                        kycStatus?.toLowerCase() === 'rejected' ? 'text-red-800' :
                                        'text-orange-800'
                                    }`}>
                                        {kycStatus?.toLowerCase() === 'pending' ? (
                                            <><strong className="font-bold">Identity Under Review:</strong> Your KYC documents have been submitted and are securely processing (1-2 business days).</>
                                        ) : kycStatus?.toLowerCase() === 'rejected' ? (
                                            <><strong className="font-bold">Identity Verification Failed:</strong> Your documents were rejected. Please click here to securely upload clear and correct documents.
                                            <Link to="/profile/kyc" className="inline-flex ml-3 px-3 py-1 bg-red-200 text-red-900 rounded-full font-semibold hover:bg-red-300 transition-colors">Resubmit &rarr;</Link></>
                                        ) : (
                                            <><strong className="font-bold">KYC Verification Required:</strong> You must complete KYC before accepting jobs.
                                            <Link to="/profile/kyc" className="inline-flex ml-3 px-3 py-1 bg-orange-200 text-orange-900 rounded-full font-semibold hover:bg-orange-300 transition-colors">Complete KYC &rarr;</Link></>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="card border-l-4 border-primary-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Active Jobs</p>
                                <p className="text-4xl font-display font-bold text-slate-900 mt-2">{stats.activeJobs}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/40 text-white transform hover:scale-110 transition-transform">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                            </div>
                        </div>
                    </div>

                    <div className="card border-l-4 border-accent-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Earnings</p>
                                <p className="text-4xl font-display font-bold text-slate-900 mt-2">NPR {Number(stats.totalEarnings || 0).toFixed(2)}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-accent-400 to-accent-600 rounded-2xl flex items-center justify-center shadow-lg shadow-accent-500/40 text-white transform hover:scale-110 transition-transform">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                        </div>
                    </div>

                    <div className="card border-l-4 border-amber-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Average Rating</p>
                                <p className="text-4xl font-display font-bold text-slate-900 mt-2">{Number(stats.averageRating || 0).toFixed(1)} <span className="text-2xl text-amber-400">★</span></p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/40 text-white transform hover:scale-110 transition-transform">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div>
                    <h2 className="text-2xl font-display font-bold text-slate-900 mb-6">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Link to={`/profile/user/${user?.id}`} className="group flex items-center p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300">
                            <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors mr-4">
                                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            </div>
                            <span className="font-semibold text-slate-800 group-hover:text-primary-600 transition-colors">View My Profile</span>
                        </Link>
                        <Link to="/jobs/my-jobs" className="group flex items-center p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300">
                            <div className="w-12 h-12 rounded-xl bg-accent-50 flex items-center justify-center group-hover:bg-accent-100 transition-colors mr-4">
                                <svg className="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                            </div>
                            <span className="font-semibold text-slate-800 group-hover:text-accent-600 transition-colors">Active Work</span>
                        </Link>
                        <Link to="/messages" className="group flex items-center p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300">
                            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-100 transition-colors mr-4">
                                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                            </div>
                            <span className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">Message Inbox</span>
                        </Link>
                    </div>
                </div>

                {/* Pending Offers List */}
                <div className="card">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                        <div className="flex items-center space-x-3">
                            <h2 className="text-2xl font-display font-bold text-slate-900">Incoming Project Offers</h2>
                            <span className="bg-indigo-100 text-indigo-800 text-sm font-semibold px-3 py-1 rounded-full">{pendingOffers.length} Pending</span>
                        </div>
                    </div>
                    {loading ? (
                        <div className="p-6 text-center text-slate-400">Loading offers...</div>
                    ) : pendingOffers.length > 0 ? (
                        <div className="space-y-4">
                            {pendingOffers.map((job) => (
                                <Link key={job.id} to={`/jobs/${job.id}`} className="block p-5 border-l-4 border-indigo-500 border-y border-r border-slate-200 rounded-r-xl hover:border-indigo-600 hover:shadow-md hover:-translate-y-0.5 transition-all bg-indigo-50/20">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <h3 className="font-bold text-lg text-slate-900">{job.title} <span className="ml-2 text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full uppercase tracking-wide font-bold">New Offer</span></h3>
                                            <p className="text-sm text-slate-600 mt-1 line-clamp-1">{job.description}</p>
                                            <div className="flex items-center mt-3 space-x-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-bold bg-green-100 text-green-800">
                                                    💲 NPR {job.budget || 'Negotiable'}
                                                </span>
                                                <span className="inline-flex items-center text-sm font-medium text-slate-600">
                                                    Offered on {new Date(job.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end space-y-2">
                                            <button 
                                                onClick={(e) => handleDeclineOffer(e, job.id)}
                                                className="w-full bg-white border border-red-300 rounded-md shadow-sm py-2 px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                            >
                                                Decline
                                            </button>
                                            <button 
                                                onClick={(e) => { e.preventDefault(); window.location.href = `/messages/${job.client_id}?negotiate=${job.id}`; }}
                                                className="w-full bg-slate-100 border border-slate-300 rounded-md shadow-sm py-2 px-5 text-sm font-bold text-slate-700 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-300 transition-colors"
                                            >
                                                Proceed to Negotiation
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 px-4 bg-slate-50/50 rounded-xl border border-dashed border-slate-200 flex flex-col items-center">
                            <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                            <h3 className="text-lg font-medium text-slate-900">No pending offers right now</h3>
                            <p className="mt-1 text-slate-500 text-center max-w-sm">Wait for clients to find your profile and propose direct negotiations. Make sure your profile looks professional!</p>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default DeveloperDashboard;
