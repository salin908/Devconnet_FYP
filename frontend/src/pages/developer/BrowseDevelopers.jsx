import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { jobApi } from '../../api';

const BrowseDevelopers = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [developers, setDevelopers] = useState([]);
    const [activeJobs, setActiveJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const devResponse = await api.get('/developers');
                setDevelopers(devResponse.data.developers || []);

                if (user?.role?.toLowerCase() === 'client') {
                    const jobsResponse = await jobApi.getMyJobs();
                    setActiveJobs(jobsResponse.jobs || []);
                }
            } catch (error) {
                console.error('Failed to fetch developers or jobs:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const handleMessage = (devId) => {
        navigate(`/messages/${devId}`);
    };

    const handleHire = (devId) => {
        const kycStatus = user?.kyc_status?.toLowerCase();
        if (kycStatus !== 'verified' && kycStatus !== 'approved') {
            alert('Please verify your KYC before hiring developers.');
            navigate('/profile');
            return;
        }
        // Navigate to the targeted job creation page
        navigate(`/jobs/hire/${devId}`);
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
                    <h1 className="text-3xl font-bold text-gray-900">Browse Developers</h1>
                    <div className="relative max-w-sm w-full">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                            placeholder="Search by name, skills, title, or location..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : developers.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No developers found</h3>
                        <p className="mt-1 text-sm text-gray-500">Wait for developers to register and pass KYC.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {developers.filter(dev => {
                            const searchTerms = searchTerm.toLowerCase().split(/[\s,]+/).filter(Boolean);
                            if (searchTerms.length === 0) return true;
                            
                            // To match the developer, EVERY term must match AT LEAST ONE property.
                            return searchTerms.every(term => {
                                const matchesName = dev.username?.toLowerCase().includes(term);
                                const matchesTitle = dev.title?.toLowerCase().includes(term);
                                const matchesLocation = dev.location?.toLowerCase().includes(term);
                                
                                let matchesSkills = false;
                                if (dev.skills) {
                                    try {
                                        let parsed = typeof dev.skills === 'string' ? JSON.parse(dev.skills) : dev.skills;
                                        if (typeof parsed === 'string') parsed = JSON.parse(parsed);
                                        let sArr = Array.isArray(parsed) ? parsed : (typeof parsed === 'string' ? parsed.split(',').map(s=>s.trim()) : []);
                                        matchesSkills = sArr.some(s => s.toLowerCase().includes(term));
                                    } catch (e) {
                                        matchesSkills = typeof dev.skills === 'string' && dev.skills.toLowerCase().includes(term);
                                    }
                                }
                                return matchesName || matchesTitle || matchesSkills || matchesLocation;
                            });
                        }).map((dev) => {
                            let skillsArr = [];
                            try {
                                let parsed = typeof dev.skills === 'string' ? JSON.parse(dev.skills) : dev.skills;
                                if (typeof parsed === 'string') {
                                    parsed = JSON.parse(parsed);
                                }
                                if (Array.isArray(parsed)) {
                                    skillsArr = parsed;
                                } else if (typeof parsed === 'string') {
                                    skillsArr = parsed.split(',').map(s=>s.trim());
                                }
                            } catch(e) {
                                skillsArr = typeof dev.skills === 'string' ? dev.skills.split(',').map(s=>s.trim()) : [];
                            }
                            
                            const primarySkill = skillsArr.length > 0 ? skillsArr[0] : (dev.title || 'Development');

                            return (
                                <div key={dev.id} className="bg-white overflow-hidden shadow rounded-lg divide-y divide-gray-200">
                                    <div className="p-6">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center text-xl font-bold text-primary-700">
                                                {dev.username?.charAt(0).toUpperCase() || 'D'}
                                            </div>
                                            <div className="ml-4 flex-1">
                                                <h3 className="text-lg font-medium text-gray-900 truncate">
                                                    <Link to={`/profile/user/${dev.id}`} className="hover:text-primary-600 transition-colors">
                                                        {dev.username}
                                                    </Link>
                                                </h3>
                                                <div className="flex flex-col">
                                                    <p className="text-sm text-gray-500 truncate">{dev.title || dev.email}</p>
                                                    {dev.location && (
                                                        <p className="text-xs text-gray-400 mt-0.5 inline-flex items-center">
                                                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                                            {dev.location}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {skillsArr.length > 0 && (
                                            <div className="mt-4 flex flex-wrap gap-1">
                                                {skillsArr.slice(0, 3).map((skill, idx) => (
                                                    <span key={idx} className="px-2 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-600 rounded-md border border-slate-200">
                                                        {skill}
                                                    </span>
                                                ))}
                                                {skillsArr.length > 3 && (
                                                    <span className="px-2 py-0.5 text-[10px] font-medium bg-slate-50 text-slate-500 rounded-md border border-slate-200">
                                                        +{skillsArr.length - 3}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <div className="mt-4 flex flex-col space-y-3">
                                            <div className="flex items-center space-x-2">
                                                <span className={`px-2 py-1 text-[10px] font-bold tracking-wide uppercase rounded-full border ${dev.kyc?.status === 'verified' || dev.kyc?.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                                                    KYC {dev.kyc?.status || 'Pending'}
                                                </span>
                                                {dev.is_verified && (
                                                    <span className="px-2 py-1 text-[10px] font-bold tracking-wide uppercase rounded-full border bg-blue-50 text-blue-700 border-blue-200">
                                                        {primarySkill} Verified
                                                    </span>
                                                )}
                                            </div>
                                            {dev.hourly_rate && (
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-sm font-bold text-slate-900">
                                                        NPR {dev.hourly_rate}/hr
                                                    </span>
                                                    {dev.is_verified && (
                                                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                                            ✓ Verified in {primarySkill}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                <div className="px-6 py-4 bg-gray-50 flex flex-col space-y-3">
                                    <button
                                        onClick={() => navigate(`/profile/user/${dev.id}`)}
                                        className="w-full bg-white border border-indigo-200 text-indigo-700 rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-semibold hover:bg-indigo-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        View Full Profile
                                    </button>
                                    
                                    {user?.role?.toLowerCase() === 'client' && (
                                        <div className="flex justify-between space-x-3">
                                            <button
                                                onClick={() => handleMessage(dev.id)}
                                                className="flex-1 bg-white border border-gray-300 rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                            >
                                                Message
                                            </button>
                                            {(() => {
                                                const isHired = activeJobs.some(job => 
                                                    job.developer_id === dev.id && 
                                                    (job.status === 'in_progress' || job.payment_status === 'paid_escrow')
                                                );
                                                return isHired ? (
                                                    <button
                                                        disabled
                                                        className="flex-1 bg-green-100 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-green-800 disabled:opacity-100 opacity-100"
                                                    >
                                                        Hired
                                                    </button>
                                                ) : dev.availability_status === 'unavailable' ? (
                                                    <button
                                                        disabled
                                                        className="flex-1 bg-slate-100 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-slate-500 cursor-not-allowed opacity-80"
                                                    >
                                                        Unavailable
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleHire(dev.id)}
                                                        className="flex-1 bg-primary-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                                    >
                                                        Hire
                                                    </button>
                                                );
                                            })()}
                                        </div>
                                    )}
                                </div>
                            </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default BrowseDevelopers;
