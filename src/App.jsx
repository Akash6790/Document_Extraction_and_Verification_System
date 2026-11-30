import { Routes, Route, Navigate, useLocation, Outlet } from "react-router-dom"
import Layout from "./layouts/layout"
import Home from "./pages/home"
import UploadPage from "./pages/upload"
import AdminDashboard from "./pages/AdminDashboard"
import UserDashboard from "./pages/UserDashboard"
// import DashboardPage from "./pages/dashboard" // Removed
import Verification from "./pages/Verification"
import Login from "./pages/Login"
import Register from "./pages/Register"
import { AuthProvider, useAuth } from "./context/AuthContext"

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="upload" element={<UploadPage />} />
          <Route path="verification" element={<Verification />} />
        </Route>

        {/* Dashboards without Navbar */}
        <Route
          element={
            <ProtectedRoute>
              {/* No Layout here, so no Navbar */}
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route path="admin-dashboard" element={<AdminDashboard />} />
          <Route path="user-dashboard" element={<UserDashboard />} />
          <Route path="dashboard" element={<Navigate to="/user-dashboard" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
