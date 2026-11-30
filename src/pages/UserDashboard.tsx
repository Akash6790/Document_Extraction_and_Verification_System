import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { CheckCircle2, AlertCircle, XCircle, Clock, Loader2, User } from "lucide-react"
import axios from "axios"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface UserProfile {
    username: string;
    email: string;
    full_name: string;
    dob: string;
    role: string;
}

interface Application {
    id: string;
    name: string;
    type: string;
    date: string;
    status: string;
    confidence: number;
}

export default function UserDashboard() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${token}` }
                };

                const [profileRes, appRes] = await Promise.all([
                    axios.get('http://localhost:8000/users/me', config),
                    axios.get('http://localhost:8000/users/applications', config)
                ]);

                setProfile(profileRes.data);
                setApplications(appRes.data);
            } catch (err: any) {
                console.error("Error fetching user data:", err);
                if (err.response && err.response.status === 401) {
                    logout();
                    navigate('/login');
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
    }, [token, logout, navigate]);

    if (loading) return <div className="p-10 text-center">Loading...</div>;
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-gradient-to-r from-blue-900 via-[#003366] to-slate-900 text-white py-4 shadow-lg mb-8">
                <div className="container mx-auto px-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-wide uppercase text-blue-50">User Dashboard</h1>
                        <p className="text-xs text-blue-200 tracking-wider">My Profile & Exams</p>
                    </div>
                    <div className="flex gap-4">
                        <Button variant="secondary" size="sm" onClick={() => navigate('/verification')}>Apply For Exam</Button>
                        <button onClick={() => { logout(); navigate('/'); }} className="text-sm bg-blue-700 hover:bg-blue-600 px-3 py-1 rounded">Logout</button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 space-y-8 pb-10">
                <div className="grid gap-8 md:grid-cols-3">
                    {/* Profile Section */}
                    <Card className="md:col-span-1 shadow-md h-fit">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                My Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Full Name</Label>
                                <Input value={profile?.full_name || ''} readOnly className="bg-slate-50" />
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input value={profile?.email || ''} readOnly className="bg-slate-50" />
                            </div>
                            <div className="space-y-2">
                                <Label>Date of Birth</Label>
                                <Input value={profile?.dob || ''} readOnly className="bg-slate-50" />
                            </div>
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Input value={profile?.role || ''} readOnly className="bg-slate-50 capitalize" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Applications Section */}
                    <Card className="md:col-span-2 shadow-md">
                        <CardHeader>
                            <CardTitle>My Exam Applications</CardTitle>
                            <CardDescription>Status of your submitted applications</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {applications.length === 0 ? (
                                    <div className="text-center py-8">
                                        <p className="text-slate-500 mb-4">You haven't applied for any exams yet.</p>
                                        <Button onClick={() => navigate('/verification')}>Apply Now</Button>
                                    </div>
                                ) : (
                                    applications.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50">
                                            <div>
                                                <p className="font-medium">Exam Application</p>
                                                <p className="text-sm text-slate-500">Submitted on {item.date}</p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <span className={`px-2 py-1 text-xs rounded-full font-bold ${item.status === 'VERIFIED' ? 'bg-green-100 text-green-700' :
                                                        item.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                                            'bg-yellow-100 text-yellow-700'
                                                        }`}>
                                                        {item.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
