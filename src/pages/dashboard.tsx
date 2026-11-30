import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { CheckCircle2, AlertCircle, XCircle, Clock, Loader2 } from "lucide-react"
import axios from "axios"
import { useAuth } from "../context/AuthContext"

interface DashboardStats {
    total_verifications: number;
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

export default function DashboardPage() {
    const { token, logout } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentVerifications, setRecentVerifications] = useState<RecentVerification[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${token}` }
                };

                const [statsRes, recentRes] = await Promise.all([
                    axios.get('http://localhost:8000/dashboard/stats', config),
                    axios.get('http://localhost:8000/dashboard/recent', config)
                ]);

                setStats(statsRes.data);
                setRecentVerifications(recentRes.data);
            } catch (err: any) {
                console.error("Error fetching dashboard data:", err);
                if (err.response && err.response.status === 401) {
                    logout();
                    setError("Session expired. Please login again.");
                } else {
                    setError("Failed to load dashboard data.");
                }
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchData();
        } else {
            setLoading(false);
        }
    }, [token]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-8 w-8 animate-spin text-[#003366]" />
                    <p className="text-slate-500">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center p-6 bg-red-50 rounded-lg border border-red-200">
                    <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-2" />
                    <h3 className="text-red-700 font-bold">Error</h3>
                    <p className="text-red-600">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-gradient-to-r from-blue-900 via-[#003366] to-slate-900 text-white py-4 shadow-lg mb-8">
                <div className="container mx-auto px-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-wide uppercase text-blue-50">Admin Dashboard</h1>
                        <p className="text-xs text-blue-200 tracking-wider">Overview & Analytics</p>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 space-y-8 pb-10">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600">
                                Total Verifications
                            </CardTitle>
                            <Clock className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-800">{stats?.total_verifications || 0}</div>
                            <p className="text-xs text-slate-500">
                                All time
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600">
                                Verified
                            </CardTitle>
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-800">{stats?.verified_count || 0}</div>
                            <p className="text-xs text-slate-500">
                                Successful matches
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-yellow-500 shadow-md hover:shadow-lg transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600">
                                Pending
                            </CardTitle>
                            <AlertCircle className="h-4 w-4 text-yellow-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-800">{stats?.pending_count || 0}</div>
                            <p className="text-xs text-slate-500">
                                Partial matches
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-red-500 shadow-md hover:shadow-lg transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600">
                                Rejected
                            </CardTitle>
                            <XCircle className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-800">{stats?.rejected_count || 0}</div>
                            <p className="text-xs text-slate-500">
                                Failed or unrelated
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    <Card className="md:col-span-2 shadow-lg border-t-4 border-t-[#003366]">
                        <CardHeader>
                            <CardTitle className="text-[#003366]">Recent Verifications</CardTitle>
                            <CardDescription>
                                Latest documents processed by the system.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {recentVerifications.length === 0 ? (
                                    <p className="text-center text-slate-500 py-4">No recent verifications found.</p>
                                ) : (
                                    recentVerifications.map((item) => (
                                        <div key={item.id} className="flex items-center p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                                            <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center mr-4">
                                                <span className="font-bold text-slate-600 text-xs">{item.id.substring(0, 4)}...</span>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium leading-none text-slate-800">{item.name || "Unknown Student"}</p>
                                                <p className="text-xs text-slate-500">
                                                    {item.type} • {item.date}
                                                </p>
                                            </div>
                                            <div className="ml-auto flex items-center gap-4">
                                                <div className="text-sm text-slate-500 hidden sm:block">
                                                    {item.status === "Verified" && (
                                                        <span className="text-green-600 font-medium text-xs bg-green-50 px-2 py-1 rounded">
                                                            {item.confidence}% Score
                                                        </span>
                                                    )}
                                                </div>
                                                <div
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${item.status === "Verified"
                                                        ? "bg-green-100 text-green-700 border border-green-200"
                                                        : item.status === "Pending"
                                                            ? "bg-yellow-100 text-yellow-700 border border-yellow-200"
                                                            : "bg-red-100 text-red-700 border border-red-200"
                                                        }`}
                                                >
                                                    {item.status}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-lg border-t-4 border-t-purple-500 h-fit">
                        <CardHeader>
                            <CardTitle className="text-purple-700 flex items-center gap-2">
                                <span className="text-xl">💡</span> Suggestions
                            </CardTitle>
                            <CardDescription>
                                Recommended actions for you.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                                    <h4 className="font-semibold text-purple-800 text-sm mb-1">Review Pending Items</h4>
                                    <p className="text-xs text-purple-600 mb-2">You have {stats?.pending_count || 0} pending verifications.</p>
                                    <button className="text-xs font-medium text-white bg-purple-600 px-3 py-1.5 rounded hover:bg-purple-700 transition w-full">Go to Review</button>
                                </div>

                                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                                    <h4 className="font-semibold text-blue-800 text-sm mb-1">System Health</h4>
                                    <p className="text-xs text-blue-600">All systems operational.</p>
                                </div>

                                <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                                    <h4 className="font-semibold text-orange-800 text-sm mb-1">Total Processed</h4>
                                    <p className="text-xs text-orange-600">{stats?.total_verifications || 0} documents verified since launch.</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
