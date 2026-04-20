import React, { useState } from 'react';
import { paymentApi } from '../../api';

const ESewaButton = ({ amount, paymentId, jobTitle }) => {
    const [loading, setLoading] = useState(false);

    const handleESewaPayment = async () => {
        setLoading(true);
        try {
            // Get eSewa payment configuration from backend (paymentId is technically the jobId here)
            const response = await paymentApi.initiatePayment(paymentId);

            const { esewaData, esewaUrl } = response;

            // Create eSewa payment form
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = esewaUrl || 'https://uat.esewa.com.np/epay/main';

            // Iterate and create hidden fields expected by eSewa
            Object.keys(esewaData).forEach(key => {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = key;
                input.value = esewaData[key];
                form.appendChild(input);
            });

            document.body.appendChild(form);
            form.submit();
        } catch (error) {
            console.error('eSewa payment initiation failed:', error);
            const errMsg = error.response?.data?.message || error.message || 'Unknown error';
            alert(`Failed to initiate eSewa payment. Error: ${errMsg}`);
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3 flex-1">
                        <h3 className="text-sm font-medium text-blue-800">Payment via eSewa</h3>
                        <div className="mt-2 text-sm text-blue-700">
                            <ul className="list-disc list-inside space-y-1">
                                <li>You will be redirected to eSewa's secure payment page</li>
                                <li>Login with your eSewa credentials to complete payment</li>
                                <li>Payment amount: <strong>NPR {parseFloat(amount).toFixed(2)}</strong></li>
                                <li>Transaction is secure and encrypted</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <button
                onClick={handleESewaPayment}
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                {loading ? (
                    <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Processing...</span>
                    </>
                ) : (
                    <>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span>Pay with eSewa</span>
                    </>
                )}
            </button>

            <p className="text-xs text-gray-500 text-center">
                Powered by eSewa - Nepal's trusted digital payment service
            </p>
        </div>
    );
};

export default ESewaButton;
