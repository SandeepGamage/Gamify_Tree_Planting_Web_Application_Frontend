import { useState, useEffect } from 'react'
import { Routes, Route, BrowserRouter as Router, useNavigate, Navigate } from 'react-router-dom'
import axios from 'axios'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Navbar from './components/Navbar'
import LoginPage from './pages/signIn&signUp/login'
import Homepage from './pages/homePage'
import SignUpPage from './pages/signIn&signUp/signUp'
import VerifyEmailPage from './pages/signIn&signUp/verifyEmail'
import AdminDashboard from './pages/admin-dashboard-components/adminDashboard'
import AdminLogin from './pages/signIn&signUp/adminLogin'
import AdminProtectedRoute from './components/AdminProtectedRoute'
import TreeAction from './pages/tree-management/TreeAction'
import TreeTracking from './pages/tree-management/TreeTracking'
import PublicTrees from './pages/tree-management/PublicTrees'
import UserDashboard from './pages/dashboard/UserDashboard'
import UserSettings from './pages/dashboard/user-settings/user-settings'
import LeaderboardPage from './pages/leaderboard'
import UserProtectedRoute from './components/UserProtectedRoute'
import UserProjects from './pages/UserProjects'
import ContactPage from './pages/contact'
import AboutUsPage from './pages/aboutUs'

// Global Axios Interceptor Component to handle token expiration
const AxiosInterceptor = () => {
  const navigate = useNavigate();

  useEffect(() => {
      // Add request interceptor
      const requestInterceptor = axios.interceptors.request.use(
          (config) => {
              const token = localStorage.getItem('token');
              if (token) {
                  config.headers.Authorization = `Bearer ${token}`;
              }
              return config;
          },
          (error) => Promise.reject(error)
      );

      const responseInterceptor = axios.interceptors.response.use(
          (response) => response,
          (error) => {
              if (error.response && (error.response.status === 401 || error.response.status === 403)) {
                  // If it's a token verification error or unauthorized
                  const errorMessage = error.response.data?.message || "";
                  if (errorMessage.toLowerCase().includes("expired") || 
                      errorMessage.toLowerCase().includes("unauthorized") || 
                      errorMessage.toLowerCase().includes("forbidden") ||
                      errorMessage.toLowerCase().includes("access denied")) {
                      
                      // Identify current section before clearing local storage
                      const isAdminSection = window.location.pathname.startsWith('/admin');
                      
                      // Clear stale auth data
                      localStorage.removeItem('token');
                      localStorage.removeItem('user');
                      
                      // Dispatch event for other components to know
                      window.dispatchEvent(new CustomEvent('authChange', { 
                          detail: { isLoggedIn: false } 
                      }));
                      
                      const urlParts = window.location.pathname.split('/');
                      // if not already going to login page, alert and redirect
                      if (urlParts[urlParts.length - 1] !== 'login' && urlParts[urlParts.length - 1] !== 'admin-login') {
                        toast.error("Session expired. Please log in again.");
                        navigate(isAdminSection ? '/admin-login' : '/login');
                      }
                  }
              }
              return Promise.reject(error);
          }
      );

      return () => {
          axios.interceptors.request.eject(requestInterceptor);
          axios.interceptors.response.eject(responseInterceptor);
      };
  }, [navigate]);

  return null;
};

function App() {
  return (
    <Router>
      <AxiosInterceptor />
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <ToastContainer position="top-right" autoClose={3000} />
        <main className="flex-1">
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/admin-login" element={<AdminLogin />} />

            {/* Dashboard Routes */}
            <Route path="/" element={<Homepage />} />
            <Route path="/dashboard/user" element={
              <UserProtectedRoute>
                <UserDashboard />
              </UserProtectedRoute>
            } />
            <Route path="/dashboard/user/profile" element={
              <UserProtectedRoute>
                <UserDashboard />
              </UserProtectedRoute>
            } />
            <Route path="/dashboard/user/settings" element={
              <UserProtectedRoute>
                <UserDashboard />
              </UserProtectedRoute>
            } />
            <Route path="/dashboard/user/plant" element={
              <UserProtectedRoute>
                <UserDashboard />
              </UserProtectedRoute>
            } />
            <Route path="/dashboard/user/forest" element={
              <UserProtectedRoute>
                <UserDashboard />
              </UserProtectedRoute>
            } />
            <Route path="/missions" element={
              <UserProtectedRoute>
                <UserProjects />
              </UserProtectedRoute>
            } />
            <Route path="/dashboard/settings" element={
              <UserProtectedRoute>
                <UserSettings />
              </UserProtectedRoute>
            } />
            <Route path="/dashboard/user/profile" element={
              <UserProtectedRoute>
                <UserDashboard />
              </UserProtectedRoute>
            } />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about-us" element={<AboutUsPage />} />
            
            {/* Protected Admin Routes */}
            <Route path="/admin" element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            } />
            <Route path="/dashboard/admin" element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            } />



            {/* Public Gallery */}
            <Route path="/public-trees" element={<PublicTrees />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
