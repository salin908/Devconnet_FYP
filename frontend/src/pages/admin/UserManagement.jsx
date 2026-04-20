import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { success, error: toastError } = useToast();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await adminApi.getAllUsers();
            setUsers(res.users || []);
        } catch (error) {
            toastError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleSuspend = async (userId) => {
        if (!window.confirm('Are you sure you want to suspend this user?')) return;
        try {
            await adminApi.suspendUser(userId);
            success('User suspended successfully');
            setUsers(users.map(u => u.id === userId ? { ...u, is_active: false } : u));
        } catch (err) {
            toastError('Failed to suspend user');
        }
    };

    const handleActivate = async (userId) => {
        if (!window.confirm('Are you sure you want to activate this user?')) return;
        try {
            await adminApi.activateUser(userId);
            success('User activated successfully');
            setUsers(users.map(u => u.id === userId ? { ...u, is_active: true } : u));
        } catch (err) {
            toastError('Failed to activate user');
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
                <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                    <div>
                        <h1 className="text-3xl font-display font-bold text-gray-900">User Management</h1>
                        <p className="text-gray-500 mt-1">Monitor, suspend, and reactivate network accounts.</p>
                    </div>
                    <span className="bg-primary-100 text-primary-800 text-sm font-bold px-4 py-1.5 rounded-full">{users.length} Total</span>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">User Details</th>
                                    <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">Platform Role</th>
                                    <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">KYC Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">Account State</th>
                                    <th className="px-6 py-4 text-right text-xs font-black text-slate-500 uppercase tracking-widest">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-500 font-medium tracking-wide">Retrieving network intelligence...</td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-500 font-medium">No users discovered on platform.</td>
                                    </tr>
                                ) : (
                                    users.map(user => (
                                        <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 flex-shrink-0 bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg flex items-center justify-center text-slate-600 font-black shadow-sm">
                                                        {user.username?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-bold text-slate-900">{user.username}</div>
                                                        <div className="text-xs font-medium text-slate-500 mt-0.5">{user.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 inline-flex text-[10px] leading-5 font-black rounded-md uppercase tracking-wider border ${user.role === 'admin' ? 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200' : user.role === 'developer' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-cyan-50 text-cyan-700 border-cyan-200'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 inline-flex text-[11px] leading-5 font-black rounded-full border ${user.kyc?.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' : user.kyc?.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' : user.kyc?.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                                                    {user.kyc?.status || 'Unsubmitted'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className={`w-2 h-2 rounded-full mr-2 ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                                    <span className={`text-sm font-bold ${user.is_active ? 'text-green-700' : 'text-red-700'}`}>
                                                        {user.is_active ? 'Active' : 'Suspended'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {user.role !== 'admin' && (
                                                    user.is_active ? (
                                                        <button onClick={() => handleSuspend(user.id)} className="text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-100 px-4 py-1.5 rounded-lg transition-colors font-bold shadow-sm">Suspend Access</button>
                                                    ) : (
                                                        <button onClick={() => handleActivate(user.id)} className="text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 border border-green-100 px-4 py-1.5 rounded-lg transition-colors font-bold shadow-sm">Restore Access</button>
                                                    )
                                                )}
                                                {user.role === 'admin' && (
                                                    <span className="text-slate-400 font-bold text-xs bg-slate-100 px-2.5 py-1.5 rounded-md uppercase tracking-wider">Protected</span>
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

export default UserManagement;
