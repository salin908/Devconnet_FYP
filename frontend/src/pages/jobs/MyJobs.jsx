import React from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { jobApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const MyJobs = () => {
    const { user } = useAuth();
    const { success, error: toastError } = useToast();
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchMyJobs();
    }, []);

    const fetchMyJobs = async () => {
        try {
            const response = await jobApi.getMyJobs();
            setJobs(response.jobs || []);
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptOffer = async (e, jobId) => {
        e.preventDefault();
        try {
            await jobApi.acceptJob(jobId);
            if (user?.role === 'client') {
                success('Offer accepted! Please complete the payment to escrow.');
            } else {
                success('Offer accepted! Waiting for client to make payment.');
            }
            setJobs(prev => prev.map(job => job.id === jobId ? { ...job, status: 'accepted' } : job));
        } catch (err) {
            toastError(err.response?.data?.message || 'Failed to accept offer');
        }
    };

    const handleDeclineOffer = async (e, jobId) => {
        e.preventDefault();
        try {
            await jobApi.rejectJob(jobId);
            success('Offer declined successfully');
            setJobs(prev => prev.filter(job => job.id !== jobId));
        } catch (err) {
            toastError(err.response?.data?.message || 'Failed to decline offer');
        }
    };

    const handleConfirmCompletion = async (e, job) => {
        e.preventDefault();
        try {
            await jobApi.confirmCompletion(job.id);
            success('Completion confirmed! Redirecting to Developer Rating...');
            navigate(`/rate/${job.developer.id}/${job.id}`);
        } catch (err) {
            toastError(err.response?.data?.message || 'Failed to confirm job completion');
        }
    };

    const handleDeveloperComplete = async (e, jobId) => {
        e.preventDefault();
        try {
            await jobApi.developerComplete(jobId);
            success('Work marked as complete! Awaiting Client review.');
            setJobs(prev => prev.map(job => job.id === jobId ? { ...job, completed_by_developer: true } : job));
        } catch (err) {
            toastError(err.response?.data?.message || 'Failed to submit finished work');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'open':
            case 'Open': return 'bg-green-100 text-green-800';
            case 'in_progress':
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'completed':
            case 'Completed': return 'bg-gray-100 text-gray-800';
            case 'cancelled':
            case 'Cancelled': return 'bg-red-100 text-red-800';
            case 'pending_acceptance': return 'bg-indigo-100 text-indigo-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredJobs = filter === 'all' ? jobs : jobs.filter(job => job.status === filter);

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-gray-900">My Jobs</h1>
                    {user?.role?.toLowerCase() === 'client' && (
                        <Link to="/developers" className="btn-primary">
                            Browse Developers
                        </Link>
                    )}
                </div>

                {/* Filter Tabs */}
                <div className="card">
                    <div className="flex space-x-4 border-b border-gray-200">
                        <button
                            onClick={() => setFilter('all')}
                            className={`pb-3 px-1 border-b-2 font-medium text-sm ${filter === 'all'
                                    ? 'border-primary-600 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            All Jobs
                        </button>
                        <button
                            onClick={() => setFilter('open')}
                            className={`pb-3 px-1 border-b-2 font-medium text-sm ${filter === 'open'
                                    ? 'border-primary-600 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            Open
                        </button>
                        <button
                            onClick={() => setFilter('in_progress')}
                            className={`pb-3 px-1 border-b-2 font-medium text-sm ${filter === 'in_progress'
                                    ? 'border-primary-600 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            In Progress
                        </button>
                        <button
                            onClick={() => setFilter('completed')}
                            className={`pb-3 px-1 border-b-2 font-medium text-sm ${filter === 'completed'
                                    ? 'border-primary-600 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            Completed
                        </button>
                    </div>
                </div>

                {/* Job List */}
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : filteredJobs.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredJobs.map((job) => (
                            <Link
                                key={job.id}
                                to={`/jobs/${job.id}`}
                                className="card hover:shadow-lg transition-shadow"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h3>
                                        <p className="text-gray-600 mb-4 whitespace-pre-wrap">{job.description}</p>

                                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                            <div className="flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <span className="font-medium text-gray-900">
                                                    NPR {job.budget || 'Negotiable'}
                                                </span>
                                            </div>
                                            <div className="flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                {job.location || 'Remote'}
                                            </div>
                                            <div className="flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                {new Date(job.created_at).toLocaleDateString()}
                                            </div>
                                        </div>

                                        {user?.role?.toLowerCase() === 'developer' && job.client_name && (
                                            <div className="mt-2 text-sm text-gray-600">
                                                Client: <span className="font-medium">{job.client_name}</span>
                                            </div>
                                        )}

                                        {user?.role?.toLowerCase() === 'client' && job.developer_name && (
                                            <div className="mt-2 text-sm text-gray-600">
                                                Developer: <span className="font-medium">{job.developer_name}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="ml-4 flex flex-col items-end space-y-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase font-bold tracking-wider shadow-sm ${getStatusColor(job.status)}`}>
                                            {job.status === 'pending_acceptance' ? 'Pending Offer' : job.status.replace('_', ' ')}
                                        </span>
                                        
                                        {/* Escrow Notification / Payment Action */}
                                        {job.status === 'accepted' && job.payment_status !== 'paid_escrow' && (
                                            <div className="mt-2 min-w-[220px] max-w-[250px] border border-amber-200 bg-amber-50/80 rounded-lg p-3 shadow-sm">
                                                {user?.role?.toLowerCase() === 'client' ? (
                                                    <div className="flex flex-col text-right">
                                                        <span className="text-xs font-extrabold text-amber-800 mb-1 flex items-center justify-end">
                                                            <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                                            Action Required
                                                        </span>
                                                        <p className="text-[11px] text-amber-700 font-medium mb-3 leading-tight opacity-90">
                                                            The developer has accepted! You must complete the payment to escrow to begin the hiring process.
                                                        </p>
                                                        <button 
                                                            onClick={(e) => { e.preventDefault(); window.location.href = `/payments/job/${job.id}`; }}
                                                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold py-2 px-3 rounded-md shadow-sm transition active:scale-95 flex items-center justify-center"
                                                        >
                                                            <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                                                            Pay to Escrow
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col text-right">
                                                        <span className="text-xs font-bold text-amber-800 mb-1 flex items-center justify-end">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse"></div>
                                                            Pending Escrow
                                                        </span>
                                                        <p className="text-[11px] text-amber-700 font-medium leading-tight opacity-90">
                                                            You accepted this job. Waiting for the client to complete their payment securely.
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        
                                        {job.payment_status === 'paid_escrow' && (
                                            <span className="mt-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold rounded-lg shadow-sm flex items-center min-w-[150px] justify-center">
                                                <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                Funded in Escrow
                                            </span>
                                        )}

                                        {/* Confirmation interface for Escrow Funded active jobs */ }
                                        {job.status === 'in_progress' && user?.role?.toLowerCase() === 'client' && (
                                            job.completed_by_developer ? (
                                                <div className="w-full mt-3 flex flex-col pt-3 border-t border-gray-100">
                                                    <button 
                                                        onClick={(e) => handleConfirmCompletion(e, job)}
                                                        className="w-full bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 text-xs font-bold text-white hover:bg-indigo-700 transition flex items-center justify-center space-x-1"
                                                    >
                                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                                        Confirm & Release Payment
                                                    </button>
                                                    <p className="text-[10px] text-gray-400 mt-2 text-center">Developer has marked this as finished</p>
                                                </div>
                                            ) : (
                                                <div className="w-full mt-3 flex flex-col pt-3 border-t border-gray-100 items-center justify-center">
                                                    <span className="text-[11px] font-bold text-gray-400 flex items-center">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-2 animate-pulse"></div>
                                                        Waiting on Developer Completion...
                                                    </span>
                                                </div>
                                            )
                                        )}
                                        {job.status === 'in_progress' && user?.role?.toLowerCase() === 'developer' && (
                                            !job.completed_by_developer ? (
                                                <div className="w-full mt-3 flex flex-col pt-3 border-t border-gray-100">
                                                    <button 
                                                        onClick={(e) => handleDeveloperComplete(e, job.id)}
                                                        className="w-full bg-emerald-600 border border-transparent rounded-md shadow-sm py-2 px-4 text-xs font-bold text-white hover:bg-emerald-700 transition flex items-center justify-center space-x-1"
                                                    >
                                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                                        Submit Finished Work
                                                    </button>
                                                    <p className="text-[10px] text-gray-400 mt-2 text-center">Sends completion alert to Client</p>
                                                </div>
                                            ) : (
                                                <div className="w-full mt-3 flex flex-col pt-3 border-t border-gray-100 items-center justify-center">
                                                    <span className="text-[11px] font-bold text-emerald-600 flex items-center">
                                                        <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                                        Submitted! Waiting for Client approval...
                                                    </span>
                                                </div>
                                            )
                                        )}
                                        {user?.role?.toLowerCase() === 'developer' && job.status === 'pending_acceptance' && (
                                            <div className="w-full mt-3 flex flex-col space-y-2">
                                                <button 
                                                    onClick={(e) => handleDeclineOffer(e, job.id)}
                                                    className="w-full bg-white border border-red-300 rounded-md shadow-sm py-1.5 px-4 text-xs font-bold text-red-700 hover:bg-red-50 transition"
                                                >
                                                    Decline
                                                </button>
                                                <button 
                                                    onClick={(e) => { e.preventDefault(); window.location.href = `/messages/${job.client ? job.client.id : job.client_id}?negotiate=${job.id}`; }}
                                                    className="w-full bg-slate-100 border border-slate-300 rounded-md shadow-sm py-1.5 px-4 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                                                >
                                                    Proceed to Negotiation
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="card text-center py-12">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No jobs found</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {user?.role?.toLowerCase() === 'client'
                                ? 'Start by browsing developers and sending an offer.'
                                : 'Wait for a direct offer from a client.'}
                        </p>
                        {user?.role?.toLowerCase() === 'client' && (
                            <Link to="/developers" className="btn-primary mt-4 inline-block">
                                Browse Developers
                            </Link>
                        )}
                        {user?.role?.toLowerCase() === 'developer' && (
                            <Link to="/jobs" className="btn-primary mt-4 inline-block">
                                Browse Jobs
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default MyJobs;

