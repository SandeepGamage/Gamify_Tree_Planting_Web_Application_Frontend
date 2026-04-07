import { useState, useEffect } from 'react'
import './App.css'
import { Routes, Route, BrowserRouter, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import LoginPage from './pages/signIn&signUp/login'
import Homepage from './pages/homePage'
import SignUpPage from './pages/signIn&signUp/signUp'
import VerifyEmailPage from './pages/signIn&signUp/verifyEmail'
import AdminDashboard from './pages/admin-dashboard-components/adminDashboard'
import AdminLogin from './pages/signIn&signUp/adminLogin'
import AdminProtectedRoute from './components/AdminProtectedRoute'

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
    <>
      <BrowserRouter>
        <AxiosInterceptor />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          
          {/* Protected Admin Routes */}
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin" element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          } />

          <Route path="/*" element={<Homepage />} />
          {/* <Route path="*" element={<NotFound />} />  */}
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
