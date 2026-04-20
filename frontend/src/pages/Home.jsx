import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50 relative overflow-hidden">
            {/* Animated Background Blobs */}
            <div className="absolute top-0 -left-4 w-72 h-72 bg-primary-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob"></div>
            <div className="absolute top-0 -right-4 w-72 h-72 bg-accent-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob" style={{animationDelay: '2s'}}></div>
            <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob" style={{animationDelay: '4s'}}></div>

            {/* Navigation */}
            <nav className="glass-nav relative z-10 w-full">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center">
                            <h1 className="text-2xl font-display font-bold text-gradient">DevConnect</h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            {user ? (
                                <Link
                                    to={`/dashboard/${user.role.toLowerCase()}`}
                                    className="btn-primary"
                                >
                                    Go to Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        className="text-slate-600 hover:text-primary-600 font-medium transition-colors"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="btn-primary"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex flex-col items-center justify-center min-h-[80vh]">
                <div className="text-center animate-fade-in-up">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-sm font-semibold mb-6 shadow-sm">
                        <span className="flex h-2 w-2 rounded-full bg-primary-600 mr-2 animate-pulse"></span>
                        The Premier Freelance Network
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                        Connect with
                        <br />
                        <span className="text-gradient">World-Class Developers</span>
                    </h1>
                    <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                        DevConnect is your trusted platform to find verified developers and build amazing projects together. Secure, transparent, and built for success.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <Link
                            to="/register"
                            className="btn-primary text-lg px-8 py-4 w-full sm:w-auto"
                        >
                            Hire Developers
                        </Link>
                        <Link
                            to="/register"
                            className="btn-secondary text-lg px-8 py-4 w-full sm:w-auto"
                        >
                            Join as Developer
                        </Link>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                        Why Choose DevConnect?
                    </h2>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        We prioritize trust, verified skills, and secure payments so you can focus on building.
                    </p>
                </div>
                
                <div className="grid md:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="glass-card flex flex-col items-start animate-fade-in-up" style={{animationDelay: '0.1s'}}>
                        <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/30 rounded-xl flex items-center justify-center mb-6 text-white transform -translate-y-2">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Verified Talent</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Every developer passes our rigorous KYC and automated skill verification process to ensure top-notch quality.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="glass-card flex flex-col items-start animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                        <div className="w-14 h-14 bg-gradient-to-br from-accent-400 to-accent-600 shadow-lg shadow-accent-500/30 rounded-xl flex items-center justify-center mb-6 text-white transform -translate-y-2">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Secure Payments</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Integrated exclusively with eSewa, featuring an admin-escrow system that guarantees funds are only released upon job completion.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="glass-card flex flex-col items-start animate-fade-in-up" style={{animationDelay: '0.3s'}}>
                        <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-500/30 rounded-xl flex items-center justify-center mb-6 text-white transform -translate-y-2">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Transparent Ratings</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Make empirical hiring decisions powered by a transparent, two-way rating system ensuring mutually beneficial outcomes.
                        </p>
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="relative z-10 w-full overflow-hidden mt-10">
                <div className="absolute inset-0 bg-slate-900"></div>
                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
                    <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
                        Ready to Build the Future?
                    </h2>
                    <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
                        Join thousands of verified developers and clients executing robust projects seamlessly on DevConnect.
                    </p>
                    <Link
                        to="/register"
                        className="inline-flex items-center justify-center bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 px-10 rounded-xl shadow-xl hover:shadow-primary-500/50 hover:-translate-y-1 transition-all duration-300 text-lg"
                    >
                        Create Your Free Account
                    </Link>
                </div>
            </div>

            {/* Footer */}
            <footer className="relative z-10 bg-slate-950 text-slate-400 py-12 border-t border-slate-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
                    <div className="mb-6 md:mb-0">
                        <span className="text-2xl font-display font-bold text-white">DevConnect</span>
                        <p className="mt-2 text-sm text-slate-500">The premier marketplace for verified technical talent.</p>
                    </div>
                    <div className="flex space-x-6">
                        <span className="text-sm cursor-pointer hover:text-white transition-colors">Privacy Policy</span>
                        <span className="text-sm cursor-pointer hover:text-white transition-colors">Terms of Service</span>
                        <span className="text-sm cursor-pointer hover:text-white transition-colors">Contact</span>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 text-center text-sm text-slate-600">
                    © 2026 DevConnect FYP. All rights reserved.
                </div>
            </footer>
        </div>
    );
};

export default Home;
