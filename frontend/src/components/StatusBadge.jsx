import React from 'react';

const StatusBadge = ({ status }) => {
    const getStatusClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'success':
                return 'status-success';
            case 'pending':
                return 'status-pending';
            case 'failed':
                return 'status-failed';
            case 'cancelled':
                return 'status-cancelled';
            default:
                return 'status-pending';
        }
    };

    const getStatusText = (status) => {
        switch (status?.toLowerCase()) {
            case 'success':
                return 'Success';
            case 'pending':
                return 'Pending';
            case 'failed':
                return 'Failed';
            case 'cancelled':
                return 'Cancelled';
            default:
                return 'Unknown';
        }
    };

    return (
        <span className={getStatusClass(status)}>
            {getStatusText(status)}
        </span>
    );
};

export default StatusBadge;
