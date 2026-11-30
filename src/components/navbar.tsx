import { Link, useNavigate } from "react-router-dom"
import { FileCheck, Upload, LayoutDashboard, LogOut, User } from "lucide-react"
import { Button } from "./ui/button"
import { useAuth } from "../context/AuthContext"

export function Navbar() {
    const { isAuthenticated, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate("/")
    }

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between">
                {/* Logo Section */}
                <Link to="/" className="mr-6 flex items-center space-x-2">
                    <FileCheck className="h-6 w-6 text-blue-600" />
                    <span className="hidden font-bold sm:inline-block text-lg text-slate-800">
                        Automated Verification and Extraction
                    </span>
                </Link>

                {/* Center Navigation */}
                <div className="hidden md:flex flex-1 items-center justify-center gap-8 text-sm font-medium text-slate-600">
                    {/* Center links removed for simplicity as per request */}
                </div>

                {/* Right Actions */}
                <div className="flex items-center justify-end space-x-4">
                    {isAuthenticated ? (
                        <nav className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                                <LogOut className="mr-2 h-4 w-4" />
                                Logout
                            </Button>
                        </nav>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Button asChild variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-700 font-semibold px-6">
                                <Link to="/login">Login</Link>
                            </Button>
                            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md hover:shadow-lg px-6">
                                <Link to="/register">Signup</Link>
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    )
}
