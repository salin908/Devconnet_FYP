import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';

const JobMonitoring = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const { success, error: toastError } = useToast();

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const res = await adminApi.getAllJobs();
            setJobs(res.jobs || []);
        } catch (error) {
            toastError('Failed to load global job list');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelJob = async (jobId) => {
        if (!window.confirm('WARNING: Are you sure you want to forcibly terminate this job? This will mark it as cancelled globally. This action is irreversible.')) return;
        try {
            await adminApi.cancelJob(jobId);
            success('Job forcefully terminated');
            setJobs(jobs.map(j => j.id === jobId ? { ...j, status: 'cancelled' } : j));
        } catch (err) {
            toastError('Failed to cancel job');
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
                <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                    <div>
                        <h1 className="text-3xl font-display font-bold text-gray-900">Job Monitoring</h1>
                        <p className="text-gray-500 mt-1">Global oversight over all ongoing freelance contracts and postings.</p>
                    </div>
                    <span className="bg-primary-100 text-primary-800 text-sm font-bold px-4 py-1.5 rounded-full">{jobs.length} Active Records</span>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">Job Integrity</th>
                                    <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">Network Participants</th>
                                    <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">Funding Pool</th>
                                    <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">Current State</th>
                                    <th className="px-6 py-4 text-right text-xs font-black text-slate-500 uppercase tracking-widest">Action Pivot</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-500 font-medium tracking-wide">Synthesizing network jobs...</td>
                                    </tr>
                                ) : jobs.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-500 font-medium">No job postings exist on platform currently.</td>
                                    </tr>
                                ) : (
                                    jobs.map(job => (
                                        <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-slate-900 line-clamp-1 max-w-[200px]">{job.title}</span>
                                                    <span className="text-xs text-slate-400 font-medium mt-1">ID: #{job.id} | Initiated: {new Date(job.created_at).toLocaleDateString()}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col space-y-1.5">
                                                    <div className="flex items-center text-sm">
                                                        <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded mr-2 tracking-wide w-12 text-center">Client</span>
                                                        <span className="font-semibold text-slate-800">{job.client?.username || 'Unknown'}</span>
                                                    </div>
                                                    <div className="flex items-center text-sm">
                                                        <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded mr-2 tracking-wide w-12 text-center">Dev</span>
                                                        <span className={job.developer ? "font-semibold text-slate-800" : "font-medium text-amber-500 italic"}>
                                                            {job.developer?.username || 'Unassigned'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-emerald-700">${Number(job.budget || 0).toFixed(2)}</span>
                                                    <span className={`text-[10px] font-bold uppercase tracking-wide mt-1 ${job.payment_status === 'released' ? 'text-green-600' : job.payment_status === 'paid_escrow' ? 'text-amber-600' : 'text-slate-400'}`}>
                                                        Escrow: {job.payment_status.replace('_', ' ')}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-bold rounded-full border shadow-sm capitalize tracking-wide ${
                                                    job.status === 'open' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                                    job.status === 'in_progress' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                                                    job.status === 'completed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                                    job.status === 'cancelled' ? 'bg-slate-100 text-slate-700 border-slate-300' :
                                                    'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}>
                                                    {job.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {job.status !== 'cancelled' && job.status !== 'completed' ? (
                                                    <button onClick={() => handleCancelJob(job.id)} className="text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-100 px-4 py-1.5 rounded-lg transition-colors font-bold shadow-sm">Force Terminate</button>
                                                ) : (
                                                    <span className="text-slate-400 font-bold text-xs bg-slate-100 px-2.5 py-1.5 rounded-md uppercase tracking-wider block text-center min-w-[120px]">Resolved</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default JobMonitoring;
