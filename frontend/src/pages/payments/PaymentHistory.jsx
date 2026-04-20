import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { paymentApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

const PaymentHistory = () => {
    const { user } = useAuth();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPaymentHistory();
    }, []);

    const fetchPaymentHistory = async () => {
        try {
            const response = await paymentApi.getPaymentHistory();
            setPayments(response.payments || []);
        } catch (error) {
            console.error('Failed to fetch payment history:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'held':
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">In Escrow</span>;
            case 'released':
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Completed</span>;
            case 'failed':
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Failed</span>;
            case 'pending':
            default:
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Pending</span>;
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="sm:flex sm:items-center">
                    <div className="sm:flex-auto">
                        <h1 className="text-3xl font-bold text-gray-900">Payment History</h1>
                        <p className="mt-2 text-sm text-gray-700">
                            A complete ledger of all your project transactions, escrow holdings, and payouts.
                        </p>
                    </div>
                </div>

                <div className="mt-8 flex flex-col">
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                {loading ? (
                                    <div className="flex justify-center items-center h-48 bg-white">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                    </div>
                                ) : payments.length === 0 ? (
                                    <div className="bg-white p-12 text-center">
                                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                        </svg>
                                        <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions</h3>
                                        <p className="mt-1 text-sm text-gray-500">You haven't made or received any payments yet.</p>
                                    </div>
                                ) : (
                                    <table className="min-w-full divide-y divide-gray-300">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                    Transaction Date
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Job Project
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    {user?.role?.toLowerCase() === 'client' ? 'Paid To' : 'Received From'}
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Status
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900 sm:pr-6">
                                                    Amount
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white">
                                            {payments.map((payment) => {
                                                const isPayer = payment.payer_id === user?.id;
                                                return (
                                                    <tr key={payment.id} className="hover:bg-gray-50 transition">
                                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm text-gray-500 sm:pl-6">
                                                            {new Date(payment.updated_at).toLocaleDateString()}
                                                            <br />
                                                            <span className="text-xs text-gray-400">{new Date(payment.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-gray-900">
                                                            <Link to={`/jobs/${payment.job_id}`} className="text-indigo-600 hover:text-indigo-900">
                                                                {payment.job?.title || `Job #${payment.job_id}`}
                                                            </Link>
                                                            {payment.esewa_transaction_id && (
                                                                <p className="text-xs text-gray-400 mt-0.5">Ref: {payment.esewa_transaction_id}</p>
                                                            )}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                            <div className="flex items-center">
                                                                <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs mr-2">
                                                                    {(isPayer ? payment.payee?.username : payment.payer?.username)?.charAt(0).toUpperCase() || '?'}
                                                                </div>
                                                                {isPayer ? payment.payee?.username : payment.payer?.username}
                                                            </div>
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                            {getStatusBadge(payment.status)}
                                                        </td>
                                                        <td className="whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-bold sm:pr-6">
                                                            <span className={isPayer ? 'text-gray-900' : 'text-green-600'}>
                                                                {isPayer ? '-' : '+'} NPR {parseFloat(payment.amount).toFixed(2)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default PaymentHistory;
