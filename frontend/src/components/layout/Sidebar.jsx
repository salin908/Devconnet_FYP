import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
    LayoutDashboard, 
    Briefcase, 
    Users, 
    MessageSquare, 
    CreditCard, 
    User, 
    ShieldCheck, 
    BadgeDollarSign,
    LogOut 
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        if (logout) logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const clientMenuItems = [
        { path: '/dashboard/client', icon: <LayoutDashboard size={20} strokeWidth={2.5} />, label: 'Dashboard' },
        { path: '/jobs/my-jobs', icon: <Briefcase size={20} strokeWidth={2.5} />, label: 'My Projects' },
        { path: '/developers', icon: <Users size={20} strokeWidth={2.5} />, label: 'Find Developers' },
        { path: '/messages', icon: <MessageSquare size={20} strokeWidth={2.5} />, label: 'Messages' },
        { path: '/payments', icon: <CreditCard size={20} strokeWidth={2.5} />, label: 'Payments' },
        { path: '/profile', icon: <User size={20} strokeWidth={2.5} />, label: 'Profile' },
    ];

    const developerMenuItems = [
        { path: '/dashboard/developer', icon: <LayoutDashboard size={20} strokeWidth={2.5} />, label: 'Dashboard' },
        { path: '/jobs/my-jobs', icon: <Briefcase size={20} strokeWidth={2.5} />, label: 'My Projects' },
        { path: '/messages', icon: <MessageSquare size={20} strokeWidth={2.5} />, label: 'Messages' },
        { path: '/payments', icon: <CreditCard size={20} strokeWidth={2.5} />, label: 'Payments' },
        { path: '/profile', icon: <User size={20} strokeWidth={2.5} />, label: 'Profile' },
    ];

    const adminMenuItems = [
        { path: '/dashboard/admin', icon: <LayoutDashboard size={20} strokeWidth={2.5} />, label: 'Dashboard' },
        { path: '/admin/users', icon: <Users size={20} strokeWidth={2.5} />, label: 'User Management' },
        { path: '/admin/kyc', icon: <ShieldCheck size={20} strokeWidth={2.5} />, label: 'KYC Approvals' },
        { path: '/admin/payments', icon: <BadgeDollarSign size={20} strokeWidth={2.5} />, label: 'Payment Approvals' },
        { path: '/admin/jobs', icon: <Briefcase size={20} strokeWidth={2.5} />, label: 'Job Monitoring' },
    ];

    const getMenuItems = () => {
        if (!user) return [];
        switch (user.role) {
            case 'client':
                return clientMenuItems;
            case 'developer':
                return developerMenuItems;
            case 'admin':
                return adminMenuItems;
            default:
                return [];
        }
    };

    const menuItems = getMenuItems();

    return (
        <aside className={`fixed md:relative top-[64px] md:top-0 left-0 h-[calc(100vh-64px)] md:h-auto w-64 bg-white shadow-lg md:shadow-sm border-r border-slate-100 z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 flex flex-col`}>
            <div className="p-5 flex-1 overflow-y-auto">
                <div className="flex items-center justify-between mb-6 px-4">
                    <h2 className="text-xs font-black tracking-widest uppercase text-slate-400">
                        {user?.role} Menu
                    </h2>
                    {onClose && (
                        <button onClick={onClose} className="md:hidden text-slate-500 hover:text-red-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
                <nav className="space-y-1.5">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={onClose}
                            className={`flex items-center space-x-3.5 px-4 py-3 rounded-xl transition-all duration-200 ${isActive(item.path)
                                ? 'bg-primary-50 text-primary-700 font-bold shadow-sm'
                                : 'text-slate-500 font-semibold hover:bg-slate-50 hover:text-slate-800'
                                }`}
                        >
                            <span className={isActive(item.path) ? "text-primary-600" : "text-slate-400"}>
                                {item.icon}
                            </span>
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>
            </div>
            <div className="p-5 border-t border-slate-100 bg-slate-50/50">
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-3.5 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all font-bold group"
                >
                    <span className="text-red-400 group-hover:text-red-500 transition-colors">
                        <LogOut size={20} strokeWidth={2.5} />
                    </span>
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
