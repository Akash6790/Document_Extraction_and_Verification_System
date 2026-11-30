import React from 'react';

const StatusResult = ({ result, onReset }) => {
    const { status, confidence_score, details } = result;

    const getStatusColor = (status) => {
        switch (status) {
            case 'MATCHED': return 'text-green-600 bg-green-100';
            case 'PARTIAL_MATCH': return 'text-yellow-600 bg-yellow-100';
            case 'NOT_MATCHED': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    return (
        <div className="space-y-6">
            <div className={`p-4 rounded-lg text-center ${getStatusColor(status)}`}>
                <h3 className="text-3xl font-bold">{status.replace('_', ' ')}</h3>
                <p className="text-sm mt-1">Confidence Score: {confidence_score}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border p-4 rounded shadow-sm">
                    <h4 className="font-bold border-b pb-2 mb-2">Aadhaar Details</h4>
                    <p>Status: <span className="font-semibold">{details.aadhaar.status}</span></p>
                    <p className="text-sm text-gray-600">{details.aadhaar.reason}</p>
                    <p className="text-xs text-gray-400 mt-1">Match Score: {details.aadhaar.score}</p>
                </div>
                <div className="border p-4 rounded shadow-sm">
                    <h4 className="font-bold border-b pb-2 mb-2">PAN Details</h4>
                    <p>Status: <span className="font-semibold">{details.pan.status}</span></p>
                    <p className="text-sm text-gray-600">{details.pan.reason}</p>
                    <p className="text-xs text-gray-400 mt-1">Match Score: {details.pan.score}</p>
                </div>
            </div>

            <button onClick={onReset} className="w-full bg-gray-600 text-white py-2 rounded hover:bg-gray-700">
                Verify Another Student
            </button>
        </div>
    );
};

export default StatusResult;
