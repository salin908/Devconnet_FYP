import React from 'react';
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { jobApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

const JobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [applicationMessage, setApplicationMessage] = useState('');
    const [isEditingBudget, setIsEditingBudget] = useState(false);
    const [newBudget, setNewBudget] = useState('');
    const [updatingBudget, setUpdatingBudget] = useState(false);

    useEffect(() => {
        fetchJobDetails();
    }, [id]);

    const fetchJobDetails = async () => {
        try {
            const response = await jobApi.getJobById(id);
            setJob(response.job || response);
        } catch (error) {
            console.error('Failed to fetch job details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptOffer = async () => {
        setApplying(true);
        try {
            await jobApi.acceptJob(id);
            alert('You have successfully accepted this project offer!');
            fetchJobDetails();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to accept offer');
        } finally {
            setApplying(false);
        }
    };

    const handleDeclineOffer = async () => {
        setApplying(true);
        try {
            await jobApi.rejectJob(id);
            alert('Offer declined');
            navigate('/jobs/my-jobs');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to decline offer');
        } finally {
            setApplying(false);
        }
    };

    const handleUpdateBudget = async () => {
        if (!newBudget || isNaN(newBudget)) return;
        setUpdatingBudget(true);
        try {
            await jobApi.updateBudget(id, newBudget);
            setIsEditingBudget(false);
            fetchJobDetails();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to update budget');
        } finally {
            setUpdatingBudget(false);
        }
    };

    const handleMessageContact = () => {
        const contactId = user?.role?.toLowerCase() === 'client' ? job.developer_id : job.client_id;
        if (contactId) {
            navigate(`/messages/${contactId}`);
        } else {
            alert('Contact not available');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Open': return 'bg-green-100 text-green-800';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Completed': return 'bg-gray-100 text-gray-800';
            case 'Cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            </DashboardLayout>
        );
    }

    if (!job) {
        return (
            <DashboardLayout>
                <div className="max-w-4xl mx-auto text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900">Job not found</h2>
                    <Link to="/jobs" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
                        Back to Jobs
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    const hasPendingOffer = user?.role?.toLowerCase() === 'developer' && job.status === 'pending_acceptance' && job.developer_id === user?.id;
    const isOwner = user?.id === job.client_id;
    const canRenegotiate = isOwner && job.payment_status !== 'paid_escrow' && job.payment_status !== 'released';
    const showMessageBtn = job.status !== 'open' && job.status !== 'cancelled';

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Link to="/jobs" className="text-primary-600 hover:text-primary-700 flex items-center">
                        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Jobs
                    </Link>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(job.status)}`}>
                        {job.status}
                    </span>
                </div>

                {/* Job Details Card */}
                <div className="card">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">{job.title}</h1>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-6">
                        <div className="flex items-center">
                            <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            
                            {isEditingBudget ? (
                                <div className="flex items-center space-x-2">
                                    <input 
                                        type="number" 
                                        className="input-field py-1 px-2 w-24 text-lg" 
                                        value={newBudget} 
                                        onChange={(e) => setNewBudget(e.target.value)} 
                                        placeholder={job.budget}
                                    />
                                    <button onClick={handleUpdateBudget} disabled={updatingBudget} className="text-sm font-medium text-green-600 hover:text-green-700">Save</button>
                                    <button onClick={() => setIsEditingBudget(false)} className="text-sm font-medium text-gray-500 hover:text-gray-700">Cancel</button>
                                </div>
                            ) : (
                                <span className="text-2xl font-bold text-gray-900 flex items-center">
                                    ${job.budget || 'Negotiable'}
                                    {canRenegotiate && (
                                        <button onClick={() => { setIsEditingBudget(true); setNewBudget(job.budget); }} className="ml-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                                            Edit
                                        </button>
                                    )}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center">
                            <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {job.location || 'Remote'}
                        </div>
                        <div className="flex items-center">
                            <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Posted {new Date(job.created_at || job.createdAt).toLocaleDateString()}
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">Description</h2>
                        <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
                    </div>

                    {job.required_skills && (
                        <div className="border-t border-gray-200 pt-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">Required Skills</h2>
                            <div className="flex flex-wrap gap-2">
                                {(() => {
                                    let skillsArr = [];
                                    try {
                                        skillsArr = typeof job.required_skills === 'string' ? JSON.parse(job.required_skills) : job.required_skills;
                                        if (!Array.isArray(skillsArr)) skillsArr = typeof job.required_skills === 'string' ? job.required_skills.split(',').map(s=>s.trim()) : [];
                                    } catch(e) {
                                        skillsArr = typeof job.required_skills === 'string' ? job.required_skills.split(',').map(s=>s.trim()) : [];
                                    }
                                    return skillsArr.map((skill, index) => (
                                        <span key={index} className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm">
                                            {skill}
                                        </span>
                                    ));
                                })()}
                            </div>
                        </div>
                    )}

                    {job.client?.username && (
                        <div className="border-t border-gray-200 pt-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">Requested By (Client)</h2>
                            <p className="text-gray-700 font-medium">@{job.client.username}</p>
                        </div>
                    )}
                    
                    {job.developer?.username && (
                        <div className="border-t border-gray-200 pt-4">
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">Targeted Developer</h2>
                            <p className="text-gray-700 font-medium">@{job.developer.username}</p>
                        </div>
                    )}
                </div>

                {/* Direct Offer Decision Interface Removed - Routed strictly to Negotiation Chat */}

                {/* Communication Action */}
                {showMessageBtn && (
                    <div className="card bg-slate-50 border border-slate-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Need to discuss details?</h3>
                                <p className="text-sm text-gray-600 mt-1">Chat directly to negotiate terms, clarify requirements, and coordinate work.</p>
                            </div>
                            <button
                                onClick={handleMessageContact}
                                className="bg-white border border-gray-300 rounded-md shadow-sm py-2 px-6 inline-flex justify-center text-sm font-bold text-gray-700 hover:bg-gray-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                </svg>
                                Message {user?.role?.toLowerCase() === 'client' ? 'Developer' : 'Client'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Owner Actions */}
                {isOwner && (
                    <div className="card">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Manage Job</h2>
                        <div className="flex space-x-4">
                            <button
                                onClick={() => navigate(`/jobs/edit/${job.id}`)}
                                className="btn-secondary"
                            >
                                Edit Job
                            </button>
                            <Link to={`/jobs/${job.id}/applications`} className="btn-primary">
                                View Applications
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default JobDetails;

