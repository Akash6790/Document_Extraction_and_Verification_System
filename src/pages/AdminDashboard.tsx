import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { CheckCircle2, AlertCircle, XCircle, Clock, Loader2 } from "lucide-react"
import axios from "axios"
import { useAuth } from "../context/AuthContext"

interface DashboardStats {
    total_users: number;
    total_applications: number;
    verified_count: number;
    pending_count: number;
    rejected_count: number;
}

interface RecentVerification {
    id: string;
    name: string;
    type: string;
    date: string;
    status: string;
    confidence: number;
}

export default function AdminDashboard() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentVerifications, setRecentVerifications] = useState<RecentVerification[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedApp, setSelectedApp] = useState<any | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${token}` }
                };

                const [statsRes, usersRes] = await Promise.all([
                    axios.get('http://localhost:8000/admin/stats', config),
                    axios.get('http://localhost:8000/admin/users', config)
                ]);

                setStats(statsRes.data);
                setRecentVerifications(usersRes.data);
            } catch (err: any) {
                console.error("Error fetching dashboard data:", err);
                if (err.response && err.response.status === 401) {
                    logout();
                    setError("Session expired. Please login again.");
                } else if (err.response && err.response.status === 403) {
                    setError("Access Denied. Admin privileges required.");
                } else {
                    setError("Failed to load dashboard data.");
                }
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchData();
        }
    }, [token]);

    const handleAction = async (id: string, status: string) => {
        if (!confirm(`Are you sure you want to ${status} this application?`)) return;
        try {
            await axios.put(`http://localhost:8000/admin/verify/${id}`, { status: status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Refresh data
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const [statsRes, usersRes] = await Promise.all([
                axios.get('http://localhost:8000/admin/stats', config),
                axios.get('http://localhost:8000/admin/users', config)
            ]);
            setStats(statsRes.data);
            setRecentVerifications(usersRes.data);
        } catch (err) {
            console.error("Action failed:", err);
            alert("Failed to update status");
        }
    };

    const handleViewDetails = async (id: string) => {
        try {
            const res = await axios.get(`http://localhost:8000/admin/application/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedApp(res.data);
            setIsModalOpen(true);
        } catch (err) {
            console.error("Failed to fetch details:", err);
            alert("Failed to load application details");
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedApp(null);
    };

    // ... (Keep existing loading/error render logic or update slightly) ...
    // Note: I will paste the entire return block for clarity/completeness or just the relevant parts.
    // For brevity, I'll return the full component since I'm rewriting the logic significantly.

    if (loading) return <div className="p-10 text-center">Loading...</div>;
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-gradient-to-r from-red-900 via-red-800 to-slate-900 text-white py-4 shadow-lg mb-8">
                <div className="container mx-auto px-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-wide uppercase text-red-50">Admin Dashboard</h1>
                        <p className="text-xs text-red-200 tracking-wider">System Management</p>
                    </div>
                    <button onClick={() => { logout(); navigate('/'); }} className="text-sm bg-red-700 hover:bg-red-600 px-3 py-1 rounded">Logout</button>
                </div>
            </header>

            <main className="container mx-auto px-4 space-y-8 pb-10">
                {/* Stats Row */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-l-4 border-l-blue-500 shadow-md">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600">Total Users</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-800">{stats?.total_users || 0}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-purple-500 shadow-md">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600">Applications</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-800">{stats?.total_applications || 0}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-yellow-500 shadow-md">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600">Pending</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-800">{stats?.pending_count || 0}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-green-500 shadow-md">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600">Verified</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-800">{stats?.verified_count || 0}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Users Table */}
                <Card className="shadow-lg border-t-4 border-t-[#003366]">
                    <CardHeader>
                        <CardTitle>User Applications</CardTitle>
                        <CardDescription>Review and verify user applications</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentVerifications.map((item) => (
                                <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium">{item.name}</p>
                                        <p className="text-sm text-slate-500">{item.date}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className={`px-2 py-1 text-xs rounded-full ${item.status === 'VERIFIED' ? 'bg-green-100 text-green-700' :
                                            item.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {item.status}
                                        </span>
                                        <button onClick={() => handleViewDetails(item.id)} className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200">View</button>

                                        {item.status === 'PENDING' && (
                                            <div className="flex gap-2">
                                                <button onClick={() => handleAction(item.id, 'VERIFIED')} className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700">Verify</button>
                                                <button onClick={() => handleAction(item.id, 'REJECTED')} className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700">Reject</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Details Modal */}
                {isModalOpen && selectedApp && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-800">Application Details</h2>
                                        <p className="text-sm text-slate-500">ID: {selectedApp.verification_id}</p>
                                    </div>
                                    <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                                        <XCircle size={24} />
                                    </button>
                                </div>

                                <div className="space-y-6">
                                    {/* Status Banner */}
                                    <div className={`p-4 rounded-lg flex items-center gap-3 ${selectedApp.status === 'VERIFIED' ? 'bg-green-100 text-green-700' :
                                        selectedApp.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                            'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {selectedApp.status === 'VERIFIED' && <CheckCircle2 />}
                                        {selectedApp.status === 'REJECTED' && <XCircle />}
                                        {selectedApp.status === 'PENDING' && <AlertCircle />}
                                        <div>
                                            <p className="font-bold">Status: {selectedApp.status}</p>
                                            <p className="text-sm">Confidence Score: {(selectedApp.confidence_score * 100).toFixed(1)}%</p>
                                        </div>
                                    </div>

                                    {/* DB Status Banner */}
                                    <div className={`p-3 rounded-lg border ${selectedApp.details.db_status === 'FOUND' ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-red-50 border-red-200 text-red-800'
                                        }`}>
                                        <p className="font-semibold">
                                            Database Record Status: {selectedApp.details.db_status === 'FOUND' ? 'Record Found' : 'Record Not Found (Automatic Rejection)'}
                                        </p>
                                    </div>

                                    {/* Details Grid */}
                                    <div className="grid gap-4">
                                        <h3 className="font-semibold text-lg text-slate-700">Detailed Comparison</h3>
                                        <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
                                            <div className="grid grid-cols-5 bg-slate-100 p-3 font-semibold text-slate-700 text-sm border-b">
                                                <div>Field</div>
                                                <div>Entered Details</div>
                                                <div>Extracted Details</div>
                                                <div>Official DB Details</div>
                                                <div>Status</div>
                                            </div>

                                            {selectedApp.details.fields && Object.entries(selectedApp.details.fields).map(([key, detail]: [string, any]) => {
                                                if (key === 'document_check' || key === 'error') return null;

                                                const formatLabel = (k: string) => k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

                                                return (
                                                    <div key={key} className="grid grid-cols-5 p-3 border-b last:border-0 text-xs sm:text-sm items-center hover:bg-slate-50">
                                                        <div className="font-medium text-slate-700">{formatLabel(key)}</div>
                                                        <div className="text-slate-600 truncate mr-2" title={detail.input}>{detail.input || '-'}</div>
                                                        <div className="text-slate-600 truncate mr-2" title={detail.extracted}>{detail.extracted || '-'}</div>
                                                        <div className={`truncate mr-2 ${selectedApp.details.db_status === 'FOUND' ? 'text-blue-700' : 'text-red-500 italic'}`} title={detail.db_value}>
                                                            {detail.db_value || '-'}
                                                        </div>
                                                        <div>
                                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold 
                                                                ${detail.status === 'MATCHED' ? 'bg-green-100 text-green-700' :
                                                                    detail.status === 'PARTIAL_MATCH' ? 'bg-yellow-100 text-yellow-700' :
                                                                        'bg-red-100 text-red-700'}`}>
                                                                {detail.status}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                            {/* Show Errors if any */}
                                            {selectedApp.details.fields?.document_check && (
                                                <div className="p-4 bg-red-50 text-red-700 border-t">
                                                    <strong>Document Error:</strong> {selectedApp.details.fields.document_check.reason}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex justify-end gap-3 pt-4 border-t">
                                        <button onClick={closeModal} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded">Close</button>
                                        {selectedApp.status === 'PENDING' && (
                                            <>
                                                <button
                                                    onClick={() => { handleAction(selectedApp.verification_id, 'REJECTED'); closeModal(); }}
                                                    className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    onClick={() => { handleAction(selectedApp.verification_id, 'VERIFIED'); closeModal(); }}
                                                    className="px-4 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                                                >
                                                    Verify
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
