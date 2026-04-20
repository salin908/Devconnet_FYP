import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalJobs: 0,
        totalPayments: 0,
        pendingKYC: 0,
        pendingPayments: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // TODO: Implement admin stats API
            setStats({
                totalUsers: 150,
                totalJobs: 75,
                totalPayments: 45,
                pendingKYC: 12,
                pendingPayments: 8
            });
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-screen bg-slate-50">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-primary-600 drop-shadow-lg"></div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in-up">
                {/* Header */}
                <div className="pb-4 border-b border-slate-200">
                    <h1 className="text-4xl font-display font-bold text-slate-900 tracking-tight">Admin <span className="text-gradient">Dashboard</span></h1>
                    <p className="text-lg text-slate-600 mt-2">Monitor exactly what is happening across the entire DevConnect platform.</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    <div className="card shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all border-t-4 border-primary-500">
                        <div className="flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Users</p>
                                <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                            </div>
                            <p className="text-3xl font-display font-bold text-slate-900">{stats.totalUsers}</p>
                        </div>
                    </div>

                    <div className="card shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all border-t-4 border-blue-500">
                        <div className="flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Jobs</p>
                                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                            </div>
                            <p className="text-3xl font-display font-bold text-slate-900">{stats.totalJobs}</p>
                        </div>
                    </div>

                    <div className="card shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all border-t-4 border-accent-500">
                        <div className="flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Payments</p>
                                <svg className="w-5 h-5 text-accent-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <p className="text-3xl font-display font-bold text-slate-900">{stats.totalPayments}</p>
                        </div>
                    </div>

                    <div className="card shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all border-t-4 border-amber-500">
                        <div className="flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending KYC</p>
                                <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <p className="text-3xl font-display font-bold text-amber-600">{stats.pendingKYC}</p>
                        </div>
                    </div>

                    <div className="card shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all border-t-4 border-red-500">
                        <div className="flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Pay</p>
                                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <p className="text-3xl font-display font-bold text-red-600">{stats.pendingPayments}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Quick Actions */}
                    <div className="lg:col-span-2 card">
                        <h2 className="text-2xl font-display font-bold text-slate-900 mb-6">Quick Actions</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Link to="/admin/users" className="group flex items-center p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-primary-500 hover:shadow-md transition-all">
                                <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center mr-3 group-hover:bg-primary-100 transition-colors">
                                    <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                </div>
                                <span className="font-semibold text-slate-700">Manage Users</span>
                            </Link>

                            <Link to="/admin/kyc" className="group flex items-center p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-amber-500 hover:shadow-md transition-all">
                                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center mr-3 group-hover:bg-amber-100 transition-colors">
                                    <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <div className="flex-1 flex justify-between items-center">
                                    <span className="font-semibold text-slate-700">KYC Approvals</span>
                                    {stats.pendingKYC > 0 && <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">{stats.pendingKYC}</span>}
                                </div>
                            </Link>

                            <Link to="/admin/payments" className="group flex items-center p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-accent-500 hover:shadow-md transition-all">
                                <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center mr-3 group-hover:bg-accent-100 transition-colors">
                                    <svg className="w-5 h-5 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <div className="flex-1 flex justify-between items-center">
                                    <span className="font-semibold text-slate-700">Payment Approvals</span>
                                    {stats.pendingPayments > 0 && <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">{stats.pendingPayments}</span>}
                                </div>
                            </Link>

                            <Link to="/admin/jobs" className="group flex items-center p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-indigo-500 hover:shadow-md transition-all">
                                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center mr-3 group-hover:bg-indigo-100 transition-colors">
                                    <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                </div>
                                <span className="font-semibold text-slate-700">Monitor Jobs</span>
                            </Link>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="card bg-slate-50 border-none">
                        <h2 className="text-xl font-display font-bold text-slate-900 mb-6">Recent Activity</h2>
                        <div className="space-y-4">
                            <div className="flex items-center p-4 bg-white rounded-xl shadow-sm">
                                <span className="h-2 w-2 bg-blue-500 rounded-full mr-4"></span>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-800">New user registered</p>
                                    <p className="text-xs text-slate-500 mt-1">2 minutes ago</p>
                                </div>
                            </div>
                            <div className="flex items-center p-4 bg-white rounded-xl shadow-sm">
                                <span className="h-2 w-2 bg-accent-500 rounded-full mr-4"></span>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-800">KYC approved</p>
                                    <p className="text-xs text-slate-500 mt-1">15 minutes ago</p>
                                </div>
                            </div>
                            <div className="flex items-center p-4 bg-white rounded-xl shadow-sm">
                                <span className="h-2 w-2 bg-amber-500 rounded-full mr-4"></span>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-800">New job posted</p>
                                    <p className="text-xs text-slate-500 mt-1">1 hour ago</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminDashboard;
