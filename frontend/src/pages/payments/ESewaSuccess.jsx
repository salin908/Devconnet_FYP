import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { paymentApi } from '../../api';
import { useToast } from '../../context/ToastContext';

const ESewaSuccess = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { success, error: toastError } = useToast();
    const [verifying, setVerifying] = useState(true);

    useEffect(() => {
        const data = searchParams.get('data');
        const oid = searchParams.get('oid');
        const amt = searchParams.get('amt');
        const refId = searchParams.get('refId');

        if (data) {
            verifyESewaPayment({ data });
        } else if (oid && amt && refId) {
            verifyESewaPayment({ oid, amt, refId });
        } else {
            setVerifying(false);
            toastError("Invalid payment verification details returned from eSewa");
        }
    }, [searchParams]);

    const verifyESewaPayment = async (payload) => {
        try {
            await paymentApi.verifyPayment(payload);
            success("Payment secured in escrow successfully!");
        } catch (error) {
            console.error("Verification failed:", error);
            toastError("Failed to verify payment with our servers.");
        } finally {
            setVerifying(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                {verifying ? (
                    <>
                        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mb-6"></div>
                        <h2 className="text-2xl font-bold text-slate-800">Verifying Payment...</h2>
                        <p className="text-slate-500 mt-2">Please wait while we confirm your payment securely.</p>
                    </>
                ) : (
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-md w-full">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Payment Handled!</h2>
                        <p className="text-slate-600 mb-8">
                            Your payment has been successfully secured in escrow. 
                            The developer will be notified immediately to start working.
                        </p>
                        <button 
                            onClick={() => navigate('/jobs/my-jobs')}
                            className="w-full btn-primary py-3"
                        >
                            Return to My Jobs
                        </button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default ESewaSuccess;
