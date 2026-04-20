import React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { kycApi } from '../../api';

const KYCSubmission = () => {
    const navigate = useNavigate();
    const [kycStatus, setKycStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [files, setFiles] = useState({
        front_photo: null,
        back_photo: null,
        passport_photo: null
    });

    useEffect(() => {
        fetchKYCStatus();
    }, []);

    const fetchKYCStatus = async () => {
        try {
            const response = await kycApi.getKYCStatus();
            setKycStatus(response.kyc_status);
        } catch (error) {
            console.error('Failed to fetch KYC status:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFiles({ ...files, [e.target.name]: e.target.files[0] });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!files.front_photo || !files.back_photo || !files.passport_photo) {
            setError('All three identity documents are strictly required.');
            return;
        }

        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            const formData = new FormData();
            formData.append('front_photo', files.front_photo);
            formData.append('back_photo', files.back_photo);
            formData.append('passport_photo', files.passport_photo);

            await kycApi.submitKYC(formData);
            setSuccess('KYC submitted successfully! Your submission is under review.');
            setKycStatus('Pending');
            setTimeout(() => navigate('/profile'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit KYC files over the network');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-primary-600 drop-shadow-md"></div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto animate-fade-in-up">
                <div className="pb-4 border-b border-slate-200 mb-8">
                    <h1 className="text-4xl font-display font-bold text-slate-900 tracking-tight">Identity <span className="text-gradient">Verification</span> (KYC)</h1>
                    <p className="text-lg text-slate-600 mt-2">Securely verify your identity to unlock all DevConnect features.</p>
                </div>

                {/* Status Banner */}
                {kycStatus && (
                    <div className={`mb-8 p-5 rounded-r-xl shadow-sm border-l-4 ${
                        kycStatus === 'Approved' ? 'bg-gradient-to-r from-green-50 to-green-100 border-green-500' :
                        kycStatus === 'Pending' ? 'bg-gradient-to-r from-amber-50 to-amber-100 border-amber-500' :
                        kycStatus === 'Rejected' ? 'bg-gradient-to-r from-red-50 to-red-100 border-red-500' :
                        'bg-gradient-to-r from-slate-50 to-slate-100 border-slate-400'
                    }`}>
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                {kycStatus === 'Approved' && <svg className="h-6 w-6 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>}
                                {kycStatus === 'Pending' && <svg className="h-6 w-6 text-amber-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>}
                                {kycStatus === 'Rejected' && <svg className="h-6 w-6 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>}
                            </div>
                            <div className="ml-4">
                                <h3 className={`text-lg font-bold ${
                                    kycStatus === 'Approved' ? 'text-green-800' :
                                    kycStatus === 'Pending' ? 'text-amber-800' :
                                    kycStatus === 'Rejected' ? 'text-red-800' :
                                    'text-slate-800'
                                }`}>Status: {kycStatus}</h3>
                                <p className={`text-sm mt-1 ${
                                    kycStatus === 'Approved' ? 'text-green-700' :
                                    kycStatus === 'Pending' ? 'text-amber-700' :
                                    kycStatus === 'Rejected' ? 'text-red-700' :
                                    'text-slate-700'
                                }`}>
                                    {kycStatus === 'Approved' && 'You are verified and can use all platform features.'}
                                    {kycStatus === 'Pending' && 'Your submission is under review. This usually takes 1-2 business days.'}
                                    {kycStatus === 'Rejected' && 'Your submission was rejected. Please resubmit with correct information.'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* KYC Form */}
                {(!kycStatus || kycStatus === 'Rejected' || kycStatus === 'Not Submitted') && (
                    <form onSubmit={handleSubmit} className="card border-t-4 border-primary-500 space-y-6">
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg shadow-sm">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded-r-lg shadow-sm">
                                {success}
                            </div>
                        )}

                        <div className="mb-6">
                            <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">Photographic Verification</h2>
                            <p className="text-sm text-slate-500">
                                Please upload clear, un-cropped photographs of your official identity documents ensuring all text remains visible.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            
                            {/* Citizenship Front */}
                            <div className="space-y-2">
                                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    Citizenship Card (Front) <span className="text-red-500">*</span>
                                </span>
                                <label htmlFor="front_photo" className="block cursor-pointer">
                                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-xl hover:border-primary-500 transition-colors bg-slate-50 relative group">
                                        <div className="space-y-1 text-center">
                                            <svg className="mx-auto h-12 w-12 text-slate-400 group-hover:text-primary-500 transition-colors" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                            <div className="flex text-sm text-slate-600 justify-center">
                                                <span className="font-medium text-primary-600 group-hover:text-primary-500">Click to upload image</span>
                                                <input id="front_photo" name="front_photo" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                                            </div>
                                            <p className="text-xs text-slate-500 font-bold overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px] mx-auto">{files.front_photo ? files.front_photo.name : 'PNG, JPG up to 5MB'}</p>
                                        </div>
                                    </div>
                                </label>
                            </div>

                            {/* Citizenship Back */}
                            <div className="space-y-2">
                                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    Citizenship Card (Back) <span className="text-red-500">*</span>
                                </span>
                                <label htmlFor="back_photo" className="block cursor-pointer">
                                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-xl hover:border-primary-500 transition-colors bg-slate-50 relative group">
                                        <div className="space-y-1 text-center">
                                            <svg className="mx-auto h-12 w-12 text-slate-400 group-hover:text-primary-500 transition-colors" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                            <div className="flex text-sm text-slate-600 justify-center">
                                                <span className="font-medium text-primary-600 group-hover:text-primary-500">Click to upload image</span>
                                                <input id="back_photo" name="back_photo" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                                            </div>
                                            <p className="text-xs text-slate-500 font-bold overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px] mx-auto">{files.back_photo ? files.back_photo.name : 'PNG, JPG up to 5MB'}</p>
                                        </div>
                                    </div>
                                </label>
                            </div>

                            {/* Passport Size Photo */}
                            <div className="space-y-2 md:col-span-2 md:w-1/2 md:mx-auto">
                                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
                                    Passport Size Photo <span className="text-red-500">*</span>
                                </span>
                                <label htmlFor="passport_photo" className="block cursor-pointer">
                                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-xl hover:border-primary-500 transition-colors bg-slate-50 relative group">
                                        <div className="space-y-1 text-center">
                                            <svg className="mx-auto h-12 w-12 text-slate-400 group-hover:text-primary-500 transition-colors" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                            <div className="flex text-sm text-slate-600 justify-center">
                                                <span className="font-medium text-primary-600 group-hover:text-primary-500">Click to upload image</span>
                                                <input id="passport_photo" name="passport_photo" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                                            </div>
                                            <p className="text-xs text-slate-500 font-bold overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px] mx-auto">{files.passport_photo ? files.passport_photo.name : 'Clear facial photo'}</p>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-500 rounded-r-xl p-5 shadow-sm mt-8">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className="h-6 w-6 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wider">Bank-Level Security</h3>
                                    <div className="mt-2 text-sm text-blue-800">
                                        <ul className="list-disc list-inside space-y-1.5 opacity-90">
                                            <li>Ensure all information matches your ID document exactly</li>
                                            <li>KYC verification typically takes <span className="font-semibold">1-2 business days</span></li>
                                            <li>Your information is encrypted securely and never shared</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => navigate('/profile')}
                                className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed min-w-[200px] flex justify-center items-center"
                            >
                                {submitting ? (
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : null}
                                {submitting ? 'Submitting secure payload...' : 'Submit for Verification'}
                            </button>
                        </div>
                    </form>
                )}

                {/* Already Approved */}
                {kycStatus === 'Approved' && (
                    <div className="card text-center py-16 border-t-4 border-green-500">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 mb-6 shadow-lg shadow-green-500/30 text-white transform hover:scale-110 transition-transform">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <h3 className="text-3xl font-display font-bold text-slate-900 mb-4">You're Verified ✅</h3>
                        <p className="text-lg text-slate-600 mb-8 max-w-lg mx-auto">
                            Thank you for verifying your identity. Your account is fully unlocked and you can now post jobs or accept freelance work.
                        </p>
                        <button onClick={() => navigate('/profile')} className="btn-primary">
                            Back to Profile
                        </button>
                    </div>
                )}

                {/* Pending Review */}
                {kycStatus === 'Pending' && (
                    <div className="card text-center py-16 border-t-4 border-amber-500">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 mb-6 shadow-lg shadow-amber-500/30 text-white animate-pulse">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <h3 className="text-3xl font-display font-bold text-slate-900 mb-4">Verification Under Review</h3>
                        <p className="text-lg text-slate-600 mb-8 max-w-lg mx-auto">
                            Our team is securely reviewing your documents. This process typically completes within <span className="font-bold text-amber-600">1-2 business days</span>. We will email you once approved!
                        </p>
                        <button onClick={() => navigate('/profile')} className="btn-secondary">
                            Back to Profile
                        </button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default KYCSubmission;
