import React, { useState } from 'react';
import { CheckCircle2, Upload, FileText, User, ArrowRight, Loader2, AlertCircle, CreditCard, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import axios from 'axios';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '../context/AuthContext';

const Verification = () => {
    interface ExtractedDetails {
        name: string;
        father_name?: string;
        dob?: string;
        aadhaar_number?: string;
        pan_number?: string;
        gender?: string;
    }

    interface VerificationDetail {
        status: string;
        score?: number;
        reason?: string;
    }

    interface VerificationResult {
        verification_id: string;
        status: string;
        confidence_score: number;
        details: Record<string, VerificationDetail>;
        db_verification_status?: string;
        db_verification_details?: Record<string, VerificationDetail>;
        extracted_data?: {
            aadhaar?: ExtractedDetails;
            pan?: ExtractedDetails;
        };
    }

    const [step, setStep] = useState(1);
    const { token } = useAuth();
    const [docType, setDocType] = useState<'aadhaar' | 'pan' | null>(null);
    const [formData, setFormData] = useState({
        fullName: '',
        fatherName: '',
        dob: '',
        gender: '',
        address: '',
        city: '',
        state: '',
        mobile: '',
        idNumber: '',
        file: null as File | null
    });

    const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files[0]) {
            setFormData(prev => ({ ...prev, file: files[0] }));
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFormData(prev => ({ ...prev, file: e.dataTransfer.files[0] }));
        }
    };

    const handleSelection = (type: 'aadhaar' | 'pan') => {
        setDocType(type);
        setStep(2);
        setError('');
        // Reset specific fields when switching, optional but cleaner
        setFormData(prev => ({ ...prev, idNumber: '', fatherName: '', gender: '' }));
    };

    const handleNext = () => {
        if (step === 2) {
            // Basic validation based on docType
            if (!formData.fullName || !formData.dob || !formData.idNumber) {
                setError('Please fill in all required fields.');
                return;
            }
            if (docType === 'pan' && !formData.fatherName) {
                setError('Father\'s Name is required for PAN verification.');
                return;
            }
            if (docType === 'aadhaar' && !formData.gender) {
                setError('Gender is required for Aadhaar verification.');
                return;
            }

            setError('');
            setStep(3);
        } else if (step === 3) {
            if (!formData.file) {
                setError('Please upload a document.');
                return;
            }
            setError('');
            handleSubmit();
        }
    };

    const handleSubmit = async () => {
        setStep(4); // Loading step
        setIsLoading(true);
        setError('');

        const data = new FormData();
        data.append('student_id', formData.mobile || 'Unknown'); // Fallback ID
        data.append('full_name', formData.fullName);
        data.append('dob', formData.dob);

        if (formData.gender) data.append('gender', formData.gender);
        if (formData.fatherName) data.append('father_name', formData.fatherName);

        if (docType === 'aadhaar') {
            data.append('aadhaar_number', formData.idNumber);
            if (formData.file) data.append('aadhaar_image', formData.file);
        } else {
            data.append('pan_number', formData.idNumber);
            if (formData.file) data.append('pan_image', formData.file);
        }

        try {
            const response = await axios.post('http://localhost:8000/verify', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                },
            });
            setVerificationResult(response.data);
            setStep(5); // Result step
        } catch (err) {
            // ...
            console.error(err);
            setError('Verification failed. Server error or connection issue.');
            setStep(3); // Go back to upload
        } finally {
            setIsLoading(false);
        }
    };

    const steps = [
        { number: 1, title: 'Select Type', icon: CreditCard },
        { number: 2, title: 'Personal Info', icon: User },
        { number: 3, title: 'Upload', icon: Upload },
        { number: 4, title: 'Verifying', icon: Loader2 },
        { number: 5, title: 'Result', icon: FileText },
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* Header */}
            <header className="bg-gradient-to-r from-blue-900 via-[#003366] to-slate-900 text-white py-4 shadow-lg">
                <div className="container mx-auto px-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" alt="Emblem" className="h-10 w-auto invert brightness-0 filter drop-shadow-md" />
                        <div>
                            <h1 className="text-xl font-bold tracking-wide uppercase text-blue-50">Govt. Document Verification</h1>
                            <p className="text-xs text-blue-200 tracking-wider">Official Portal</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Stepper */}
                <div className="mb-8">
                    <div className="flex justify-between items-center relative">
                        <div className="absolute left-0 top-1/2 w-full h-1 bg-slate-200 -z-10 transform -translate-y-1/2"></div>
                        {steps.map((s) => (
                            <div key={s.number} className={`flex flex-col items-center bg-slate-50 px-2 ${step >= s.number ? 'text-[#003366]' : 'text-slate-400'}`}>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 mb-2 transition-colors ${step >= s.number ? 'border-[#003366] bg-[#003366] text-white' : 'border-slate-300 bg-white'}`}>
                                    {step > s.number ? <CheckCircle2 size={20} /> : <s.icon size={20} />}
                                </div>
                                <span className="text-xs font-semibold uppercase tracking-wider hidden sm:block">{s.title}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Content Card */}
                <div className="bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden min-h-[500px]">
                    <div className="bg-slate-100 px-6 py-4 border-b border-slate-200">
                        <h2 className="text-lg font-semibold text-[#003366]">
                            {step === 1 && "Step 1: Select Document Type"}
                            {step === 2 && `Step 2: Enter ${docType === 'aadhaar' ? 'Aadhaar' : 'PAN'} Details`}
                            {step === 3 && "Step 3: Upload Document"}
                            {step === 4 && "Verifying Document..."}
                            {step === 5 && "Verification Report"}
                        </h2>
                    </div>

                    <div className="p-8">
                        {error && step !== 5 && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded flex items-center gap-2">
                                <AlertCircle size={20} />
                                {error}
                            </div>
                        )}

                        {step === 1 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-8">
                                <Card
                                    className="cursor-pointer hover:shadow-xl transition-all hover:border-[#003366] group"
                                    onClick={() => handleSelection('aadhaar')}
                                >
                                    <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
                                        <div className="p-4 rounded-full bg-blue-50 text-[#003366] group-hover:bg-[#003366] group-hover:text-white transition-colors">
                                            <FileText size={48} />
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800">Aadhaar Verification</h3>
                                        <p className="text-center text-slate-500 text-sm">
                                            Verify using UIDAI Aadhaar Card. Checks Name, DOB, Gender, and Address.
                                        </p>
                                        <Button variant="ghost" className="text-[#003366] font-semibold">Select Aadhaar <ChevronRight size={16} /></Button>
                                    </CardContent>
                                </Card>

                                <Card
                                    className="cursor-pointer hover:shadow-xl transition-all hover:border-[#003366] group"
                                    onClick={() => handleSelection('pan')}
                                >
                                    <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
                                        <div className="p-4 rounded-full bg-blue-50 text-[#003366] group-hover:bg-[#003366] group-hover:text-white transition-colors">
                                            <CreditCard size={48} />
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800">PAN Verification</h3>
                                        <p className="text-center text-slate-500 text-sm">
                                            Verify using Income Tax PAN Card. Checks Name, Father's Name, and DOB.
                                        </p>
                                        <Button variant="ghost" className="text-[#003366] font-semibold">Select PAN <ChevronRight size={16} /></Button>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="fullName">Full Name</Label>
                                        <input
                                            id="fullName"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            className="w-full p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366]"
                                            placeholder="As per document"
                                        />
                                    </div>

                                    {docType === 'pan' && (
                                        <div className="space-y-2">
                                            <Label htmlFor="fatherName">Father's Name</Label>
                                            <input
                                                id="fatherName"
                                                name="fatherName"
                                                value={formData.fatherName}
                                                onChange={handleInputChange}
                                                className="w-full p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366]"
                                                placeholder="Father's Full Name"
                                            />
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <Label htmlFor="dob">Date of Birth</Label>
                                        <input
                                            type="date"
                                            id="dob"
                                            name="dob"
                                            value={formData.dob}
                                            onChange={handleInputChange}
                                            className="w-full p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366]"
                                        />
                                    </div>

                                    {docType === 'aadhaar' && (
                                        <>
                                            <div className="space-y-2">
                                                <Label htmlFor="gender">Gender</Label>
                                                <select
                                                    id="gender"
                                                    name="gender"
                                                    value={formData.gender}
                                                    onChange={handleInputChange}
                                                    className="w-full p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366]"
                                                >
                                                    <option value="">Select Gender</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="address">Address (Optional)</Label>
                                                <input
                                                    id="address"
                                                    name="address"
                                                    value={formData.address}
                                                    onChange={handleInputChange}
                                                    className="w-full p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366]"
                                                />
                                            </div>
                                        </>
                                    )}

                                    <div className="space-y-2">
                                        <Label htmlFor="mobile">Mobile Number (For Record)</Label>
                                        <input
                                            id="mobile"
                                            name="mobile"
                                            value={formData.mobile}
                                            onChange={handleInputChange}
                                            className="w-full p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366]"
                                            placeholder="10 digit number"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="idNumber">
                                            {docType === 'aadhaar' ? 'Aadhaar Number' : 'PAN Number'}
                                        </Label>
                                        <input
                                            id="idNumber"
                                            name="idNumber"
                                            value={formData.idNumber}
                                            onChange={handleInputChange}
                                            className="w-full p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366]"
                                            placeholder={docType === 'aadhaar' ? '12 digit number' : '10 character alphanumeric'}
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center justify-center bg-slate-50 rounded-lg p-6">
                                    <div className="text-center text-slate-400">
                                        <p>Please ensure details match the {docType === 'aadhaar' ? 'Aadhaar' : 'PAN'} card exactly.</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-4">
                                <h3 className="font-semibold text-slate-700 border-b pb-2">Upload {docType === 'aadhaar' ? 'Aadhaar Card' : 'PAN Card'}</h3>
                                <div
                                    className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center h-64 transition-colors cursor-pointer
                                        ${dragActive ? 'border-[#003366] bg-blue-50' : 'border-slate-300 hover:border-slate-400'}`}
                                    onDragEnter={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDragOver={handleDrag}
                                    onDrop={handleDrop}
                                    onClick={() => document.getElementById('file-upload')?.click()}
                                >
                                    <input
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        onChange={handleFileChange}
                                        accept="image/*,.pdf"
                                    />
                                    {formData.file ? (
                                        <div className="flex flex-col items-center">
                                            <FileText size={48} className="text-[#003366] mb-2" />
                                            <p className="font-medium text-slate-700">{formData.file.name}</p>
                                            <p className="text-xs text-slate-500">{(formData.file.size / 1024).toFixed(1)} KB</p>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="mt-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                onClick={(e: React.MouseEvent) => {
                                                    e.stopPropagation();
                                                    setFormData(prev => ({ ...prev, file: null }));
                                                }}
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center">
                                            <Upload size={48} className={`mb-2 ${dragActive ? 'text-[#003366]' : 'text-slate-400'}`} />
                                            <p className="font-medium text-slate-700">Drag & Drop {docType === 'aadhaar' ? 'Aadhaar' : 'PAN'} image here</p>
                                            <p className="text-sm text-slate-500 mt-1">or click to browse</p>
                                            <p className="text-xs text-slate-400 mt-4">Supports JPG, PNG</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="flex flex-col items-center justify-center py-16 space-y-6">
                                <Loader2 className="animate-spin text-[#003366]" size={64} />
                                <div className="text-center">
                                    <h3 className="text-xl font-semibold text-slate-800">Verifying Documents...</h3>
                                    <p className="text-slate-500 mt-2">Extracting data and matching with input...</p>
                                </div>
                            </div>
                        )}

                        {step === 5 && verificationResult && (
                            <div className="space-y-8">
                                {/* Analysis Result */}
                                <div>
                                    <h4 className="text-lg font-bold text-[#003366] mb-3">Verification Report</h4>

                                    {/* Overall Status Banner */}
                                    <div className={`p-6 rounded-lg border-l-4 mb-6 ${verificationResult.status === 'MATCHED' || verificationResult.status === 'VERIFIED' ? 'bg-green-50 border-green-500' : verificationResult.status === 'PARTIAL_MATCH' ? 'bg-yellow-50 border-yellow-500' : 'bg-red-50 border-red-500'}`}>
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-full ${verificationResult.status === 'MATCHED' || verificationResult.status === 'VERIFIED' ? 'bg-green-100 text-green-600' : verificationResult.status === 'PARTIAL_MATCH' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                                                {verificationResult.status === 'MATCHED' || verificationResult.status === 'VERIFIED' ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-slate-800">
                                                    {verificationResult.status === 'MATCHED' || verificationResult.status === 'VERIFIED' ? 'Document Verified' :
                                                        verificationResult.status === 'PENDING' ? 'Application Submitted' :
                                                            verificationResult.status === 'PARTIAL_MATCH' ? 'Partial Match Detected' : 'Verification Failed'}
                                                </h3>
                                                <p className="text-slate-600">Confidence Score: {(verificationResult.confidence_score * 100).toFixed(1)}%</p>
                                                {verificationResult.details.document_check && (
                                                    <p className="text-red-600 font-bold mt-1">Error: {verificationResult.details.document_check.reason}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Comparison Table */}
                                    {!verificationResult.details.document_check && (
                                        <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
                                            <div className="grid grid-cols-4 bg-slate-100 p-3 font-semibold text-slate-700 text-sm border-b">
                                                <div>Field</div>
                                                <div>Input Data</div>
                                                <div>Extracted Data</div>
                                                <div>Status</div>
                                            </div>

                                            {(() => {
                                                const fields = [
                                                    { label: 'Full Name', key: 'name', input: formData.fullName, extractedKey: 'name' },
                                                ];

                                                // Skipping DOB for PAN as per demo requirement (Model issue)
                                                if (docType !== 'pan') {
                                                    fields.push({ label: 'Date of Birth', key: 'dob', input: formData.dob, extractedKey: 'dob' });
                                                }

                                                if (docType === 'pan') {
                                                    fields.push({ label: "Father's Name", key: 'father_name', input: formData.fatherName, extractedKey: 'father_name' });
                                                    fields.push({ label: 'PAN Number', key: 'pan_number', input: formData.idNumber, extractedKey: 'pan_number' });
                                                } else {
                                                    fields.push({ label: 'Gender', key: 'gender', input: formData.gender, extractedKey: 'gender' });
                                                    fields.push({ label: 'Aadhaar Number', key: 'aadhaar_number', input: formData.idNumber, extractedKey: 'aadhaar_number' });
                                                }

                                                const extractedSource = docType === 'aadhaar'
                                                    ? verificationResult.extracted_data?.aadhaar
                                                    : verificationResult.extracted_data?.pan;

                                                return fields.map((field) => {
                                                    const detail = verificationResult.details[field.key];
                                                    const status = detail?.status || "UNKNOWN";
                                                    const isMatch = status === 'MATCHED';
                                                    let extractedValue = extractedSource ? (extractedSource as any)[field.extractedKey] : 'N/A';
                                                    if (!extractedValue) extractedValue = "Not Found";

                                                    return (
                                                        <div key={field.key} className="grid grid-cols-4 p-3 border-b last:border-0 text-sm items-center hover:bg-slate-50 relative">
                                                            <div className="font-medium text-slate-700">{field.label}</div>
                                                            <div className="text-slate-600 truncate mr-2" title={field.input}>{field.input}</div>
                                                            <div className={`truncate mr-2 ${isMatch ? 'text-slate-600' : 'text-red-600 font-medium'}`} title={extractedValue}>
                                                                {extractedValue}
                                                            </div>
                                                            <div>
                                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold 
                                                                    ${isMatch ? 'bg-green-100 text-green-700' :
                                                                        status === 'PARTIAL_MATCH' ? 'bg-yellow-100 text-yellow-700' :
                                                                            'bg-red-100 text-red-700'}`}>
                                                                    {status.replace('_', ' ')}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                });
                                            })()}
                                        </div>
                                    )}
                                </div>

                                {/* Section 2: Database Input Verification */}
                                {verificationResult.db_verification_status && (
                                    <div className="border-t pt-8">
                                        <h4 className="text-lg font-bold text-[#003366] mb-3">Official Registry Check</h4>
                                        <div className={`p-6 rounded-lg border-l-4 ${verificationResult.db_verification_status === 'MATCHED' ? 'bg-green-50 border-green-500' : verificationResult.db_verification_status === 'PARTIAL_MATCH' ? 'bg-yellow-50 border-yellow-500' : verificationResult.db_verification_status === 'NOT_PERFORMED' ? 'bg-gray-50 border-gray-400' : 'bg-red-50 border-red-500'}`}>
                                            <div className="flex items-center gap-4">
                                                <div className={`p-3 rounded-full ${verificationResult.db_verification_status === 'MATCHED' ? 'bg-green-100 text-green-600' : verificationResult.db_verification_status === 'PARTIAL_MATCH' ? 'bg-yellow-100 text-yellow-600' : verificationResult.db_verification_status === 'NOT_PERFORMED' ? 'bg-gray-200 text-gray-600' : 'bg-red-100 text-red-600'}`}>
                                                    {verificationResult.db_verification_status === 'MATCHED' ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
                                                </div>
                                                <div>
                                                    <h3 className="text-xl font-bold text-slate-800">
                                                        {verificationResult.db_verification_status === 'MATCHED' ? 'Verified in Registry' : verificationResult.db_verification_status === 'NOT_PERFORMED' ? 'Not Found in Registry' : 'Mismatch with Registry'}
                                                    </h3>
                                                    <p className="text-slate-600">{verificationResult.db_verification_status === 'NOT_PERFORMED' ? 'No record found for this ID.' : 'Document data compared with official government records.'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-center pt-8">
                                    <Button onClick={() => { setStep(1); setVerificationResult(null); setDocType(null); }} className="bg-[#003366] hover:bg-[#002244] px-8">
                                        Verify Another Document
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    {step < 4 && step > 1 && (
                        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between">
                            <Button variant="outline" onClick={() => setStep(step - 1)}>Back</Button>
                            <Button onClick={handleNext} className="bg-[#003366] hover:bg-[#002244] text-white px-8">
                                {step === 3 ? 'Submit for Verification' : 'Next'} <ArrowRight size={16} className="ml-2" />
                            </Button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Verification;
