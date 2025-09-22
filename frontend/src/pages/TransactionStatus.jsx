import React, { useState } from 'react';
import { transactionsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const TransactionStatus = () => {
    const [customOrderId, setCustomOrderId] = useState('');
    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!customOrderId.trim()) {
            setError('Please enter a transaction ID');
            return;
        }

        try {
            setLoading(true);
            setError('');
            setTransaction(null);

            const response = await transactionsAPI.getStatus(customOrderId);

            if (response.data.success) {
                setTransaction(response.data.data);
            } else {
                setError(response.data.message || 'Transaction not found');
            }
        } catch (error) {
            console.error('Error fetching transaction status:', error);
            setError(error.response?.data?.message || 'Failed to fetch transaction status');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(amount);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Transaction Status Check</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Enter a transaction ID to check its current status
                </p>
            </div>

            {/* Search Form */}
            <div className="card p-6">
                <form onSubmit={handleSearch} className="space-y-4">
                    <div>
                        <label htmlFor="customOrderId" className="block text-sm font-medium text-gray-700 mb-2">
                            Transaction ID
                        </label>
                        <div className="flex space-x-4">
                            <input
                                type="text"
                                id="customOrderId"
                                value={customOrderId}
                                onChange={(e) => setCustomOrderId(e.target.value)}
                                placeholder="Enter transaction ID (e.g., ORDER_1234567890_abc123)"
                                className="flex-1 input-field"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <LoadingSpinner size="sm" />
                                ) : (
                                    <>
                                        <MagnifyingGlassIcon className="h-4 w-4" />
                                        <span>Search</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Error Message */}
            {error && (
                <div className="rounded-md bg-danger-50 p-4">
                    <div className="text-sm text-danger-700">{error}</div>
                </div>
            )}

            {/* Transaction Details */}
            {transaction && (
                <div className="card">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900">Transaction Details</h3>
                    </div>
                    <div className="px-6 py-4">
                        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Transaction ID</dt>
                                <dd className="mt-1 text-sm text-gray-900 font-mono">
                                    {transaction.custom_order_id}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Collect ID</dt>
                                <dd className="mt-1 text-sm text-gray-900 font-mono">
                                    {transaction.collect_id}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">School ID</dt>
                                <dd className="mt-1 text-sm text-gray-900 font-mono">
                                    {transaction.school_id}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Gateway</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {transaction.gateway}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Order Amount</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {formatCurrency(transaction.order_amount)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Transaction Amount</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {formatCurrency(transaction.transaction_amount)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Status</dt>
                                <dd className="mt-1">
                                    <StatusBadge status={transaction.status} />
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Payment Mode</dt>
                                <dd className="mt-1 text-sm text-gray-900 capitalize">
                                    {transaction.payment_mode}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Bank Reference</dt>
                                <dd className="mt-1 text-sm text-gray-900 font-mono">
                                    {transaction.bank_reference}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Payment Time</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {formatDate(transaction.payment_time)}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {/* Student Information */}
                    <div className="px-6 py-4 border-t border-gray-200">
                        <h4 className="text-md font-medium text-gray-900 mb-4">Student Information</h4>
                        <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-3">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Name</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {transaction.student_info?.name}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Student ID</dt>
                                <dd className="mt-1 text-sm text-gray-900 font-mono">
                                    {transaction.student_info?.id}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-sm font-medium text-gray-500">Email</dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                    {transaction.student_info?.email}
                                </dd>
                            </div>
                        </dl>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TransactionStatus;
