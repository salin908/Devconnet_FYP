import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { isAuthenticated, user, loading } = useAuth();

    // TEMPORARY: Bypass authentication for frontend testing
    // TODO: Remove this before production!
    const BYPASS_AUTH = true;

    if (BYPASS_AUTH) {
        return children;
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Check role-based access if allowedRoles is specified
    if (allowedRoles && allowedRoles.length > 0) {
        if (!user || !allowedRoles.includes(user.role)) {
            // Redirect to appropriate dashboard based on user role
            const dashboardMap = {
                'client': '/dashboard/client',
                'developer': '/dashboard/developer',
                'admin': '/dashboard/admin'
            };
            return <Navigate to={dashboardMap[user?.role] || '/login'} replace />;
        }
    }

    return children;
};

export default ProtectedRoute;
