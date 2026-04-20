import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

// Public Pages
import Home from './pages/Home';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Dashboard Pages
import ClientDashboard from './pages/dashboard/ClientDashboard';
import DeveloperDashboard from './pages/dashboard/DeveloperDashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';

// Profile Pages
import ViewProfile from './pages/profile/ViewProfile';
import EditProfile from './pages/profile/EditProfile';
import KYCSubmission from './pages/profile/KYCSubmission';

// Developer Pages
import SkillTest from './pages/developer/SkillTest';
import BrowseDevelopers from './pages/developer/BrowseDevelopers';

// Rating Pages
import RateUser from './pages/ratings/RateUser';
import UserRatings from './pages/ratings/UserRatings';

// Placeholders
import ComingSoon from './pages/ComingSoon';

// Job Pages
import CreateJob from './pages/jobs/CreateJob';
import MyJobs from './pages/jobs/MyJobs';
import JobDetails from './pages/jobs/JobDetails';

// Message Pages
import Conversations from './pages/messages/Conversations';

// Payment Pages
import PaymentDetails from './pages/payments/PaymentDetails';
import ESewaSuccess from './pages/payments/ESewaSuccess';
import ESewaFailure from './pages/payments/ESewaFailure';
import PaymentHistory from './pages/payments/PaymentHistory';

// Admin Pages
import UserManagement from './pages/admin/UserManagement';
import KYCApprovals from './pages/admin/KYCApprovals';
import PaymentApprovals from './pages/admin/PaymentApprovals';
import JobMonitoring from './pages/admin/JobMonitoring';

// Messages Page - Handled by Conversations component

function App() {
    return (
        <ToastProvider>
            <AuthProvider>
                <Router>
                    <ScrollToTop />
                    <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/verify-otp" element={<VerifyOTP />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />

                    {/* Protected Routes - Dashboards */}
                    <Route
                        path="/dashboard/client"
                        element={
                            <ProtectedRoute allowedRoles={['client']}>
                                <ClientDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/dashboard/developer"
                        element={
                            <ProtectedRoute allowedRoles={['developer']}>
                                <DeveloperDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/dashboard/admin"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Protected Routes - Jobs */}
                    <Route 
                        path="/jobs/hire/:developerId" 
                        element={
                            <ProtectedRoute allowedRoles={['client']}>
                                <CreateJob />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/jobs/my-jobs" 
                        element={
                            <ProtectedRoute>
                                <MyJobs />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/jobs/:id" 
                        element={
                            <ProtectedRoute>
                                <JobDetails />
                            </ProtectedRoute>
                        } 
                    />

                    {/* Protected Routes - Messages */}
                    <Route 
                        path="/messages" 
                        element={
                            <ProtectedRoute>
                                <Conversations />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/messages/:userId" 
                        element={
                            <ProtectedRoute>
                                <Conversations />
                            </ProtectedRoute>
                        } 
                    />

                    {/* Generic Coming Soon Routes and Payment */}
                    <Route 
                        path="/payments" 
                        element={
                            <ProtectedRoute>
                                <PaymentHistory />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/payments/job/:id" 
                        element={
                            <ProtectedRoute>
                                <PaymentDetails />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/payment/success" 
                        element={
                            <ProtectedRoute>
                                <ESewaSuccess />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/payment/failure" 
                        element={
                            <ProtectedRoute>
                                <ESewaFailure />
                            </ProtectedRoute>
                        } 
                    />

                    {/* Protected Routes - Profile */}
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <ViewProfile />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile/user/:userId"
                        element={
                            <ProtectedRoute>
                                <ViewProfile />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile/edit"
                        element={
                            <ProtectedRoute>
                                <EditProfile />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile/kyc"
                        element={
                            <ProtectedRoute>
                                <KYCSubmission />
                            </ProtectedRoute>
                        }
                    />

                    {/* Protected Routes - Developer */}
                    <Route
                        path="/developer/skill-test"
                        element={
                            <ProtectedRoute allowedRoles={['developer']}>
                                <SkillTest />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/developers"
                        element={
                            <ProtectedRoute>
                                <BrowseDevelopers />
                            </ProtectedRoute>
                        }
                    />

                    {/* Protected Routes - Ratings */}
                    <Route
                        path="/rate/:userId/:jobId"
                        element={
                            <ProtectedRoute>
                                <RateUser />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/ratings/:userId"
                        element={
                            <ProtectedRoute>
                                <UserRatings />
                            </ProtectedRoute>
                        }
                    />

                    {/* Protected Routes - Admin */}
                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <UserManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/kyc"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <KYCApprovals />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/payments"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <PaymentApprovals />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/jobs"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <JobMonitoring />
                            </ProtectedRoute>
                        }
                    />

                    {/* Fallback Route */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
            </AuthProvider>
        </ToastProvider>
    );
}

export default App;
