import React, { useState } from 'react';
import axios from 'axios';
import StatusResult from './StatusResult';

const VerificationForm = () => {
    const [formData, setFormData] = useState({
        student_id: '',
        full_name: '',
        dob: '',
        aadhaar_number: '',
        pan_number: ''
    });
    const [aadhaarFile, setAadhaarFile] = useState(null);
    const [panFile, setPanFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e, type) => {
        if (type === 'aadhaar') setAadhaarFile(e.target.files[0]);
        if (type === 'pan') setPanFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        data.append('aadhaar_image', aadhaarFile);
        data.append('pan_image', panFile);

        try {
            const response = await axios.post('http://localhost:8000/verify', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResult(response.data);
        } catch (err) {
            setError('Verification failed. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md mt-10">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Student Document Verification</h2>

            {!result ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="student_id" placeholder="Student ID" onChange={handleChange} required className="p-2 border rounded" />
                        <input type="text" name="full_name" placeholder="Full Name" onChange={handleChange} required className="p-2 border rounded" />
                        <input type="date" name="dob" placeholder="Date of Birth" onChange={handleChange} required className="p-2 border rounded" />
                        <input type="text" name="aadhaar_number" placeholder="Aadhaar Number" onChange={handleChange} required className="p-2 border rounded" />
                        <input type="text" name="pan_number" placeholder="PAN Number" onChange={handleChange} required className="p-2 border rounded" />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium">Upload Aadhaar Card</label>
                        <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'aadhaar')} required className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium">Upload PAN Card</label>
                        <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'pan')} required className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    </div>

                    <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-blue-300">
                        {loading ? 'Verifying...' : 'Verify Documents'}
                    </button>

                    {error && <p className="text-red-500 text-center">{error}</p>}
                </form>
            ) : (
                <StatusResult result={result} onReset={() => setResult(null)} />
            )}
        </div>
    );
};

export default VerificationForm;
