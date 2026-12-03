import { Outlet } from "react-router-dom"
import { Navbar } from "../components/navbar"

// this will be the complete layout 
export default function Layout() {
    return (
        <div className="min-h-screen bg-background font-sans antialiased">
            <Navbar />
            <main className="container py-6">
                <Outlet />
            </main>
        </div>
    )
}
