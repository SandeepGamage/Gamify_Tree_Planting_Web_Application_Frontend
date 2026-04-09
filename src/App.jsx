import { useState, useEffect } from 'react'
import './App.css'
import { Routes, Route, BrowserRouter as Router, useNavigate, Navigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import Navbar from './components/layout/Navbar'
import LoginPage from './pages/signIn&signUp/login'
import Homepage from './pages/homePage'
import SignUpPage from './pages/signIn&signUp/signUp'
import VerifyEmailPage from './pages/signIn&signUp/verifyEmail'
import AdminDashboard from './pages/admin-dashboard-components/adminDashboard'
import AdminLogin from './pages/signIn&signUp/adminLogin'
import AdminProtectedRoute from './components/AdminProtectedRoute'
import PlantTree from './pages/tree-management/PlantTree'
import TreeCollection from './pages/tree-management/TreeCollection'
import TreeAnalytics from './pages/tree-management/TreeAnalytics'
import UserDashboard from './pages/dashboard/UserDashboard'
import ProjectsPage from './pages/projects/ProjectsPage'

// Global Axios Interceptor Component to handle token expiration
const AxiosInterceptor = () => {
  const navigate = useNavigate();

  useEffect(() => {
      const interceptor = axios.interceptors.response.use(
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
          axios.interceptors.response.eject(interceptor);
      };
  }, [navigate]);

  return null;
};

function App() {
  return (
    <Router>
      <AxiosInterceptor />
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/admin-login" element={<AdminLogin />} />

            {/* Dashboard Routes */}
            <Route path="/" element={<Homepage />} />
            <Route path="/dashboard/user" element={<UserDashboard />} />
            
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

            {/* Tree Management Routes */}
            <Route path="/tree-management">
              <Route path="plant" element={<PlantTree />} />
              <Route path="collection" element={<TreeCollection />} />
              <Route path="analytics" element={<TreeAnalytics />} />
            </Route>

            <Route path="/projects" element={<ProjectsPage />} />

            {/* Fallback */}
            <Route path="*" element={
              <div className="flex flex-col items-center justify-center h-full py-20">
                <h1 className="text-4xl font-bold text-gray-900 leading-tight">404</h1>
                <p className="text-gray-500 mt-2">Page not found</p>
              </div>
            } />
          </Routes>
        </main>
        
        <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm text-gray-400">© 2026 EcoPlant. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
