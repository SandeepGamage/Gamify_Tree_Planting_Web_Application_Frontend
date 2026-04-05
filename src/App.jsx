import { useState } from 'react'
import './App.css'
import { Routes, Route, BrowserRouter } from 'react-router-dom'
import LoginPage from './pages/signIn&signUp/login'
import Homepage from './pages/homePage'
import SignUpPage from './pages/signIn&signUp/signUp'
import VerifyEmailPage from './pages/signIn&signUp/verifyEmail'
import AdminDashboard from './pages/admin-dashboard-components/adminDashboard'
import AdminLogin from './pages/signIn&signUp/adminLogin'
import AdminProtectedRoute from './components/AdminProtectedRoute'

function App() {
  return (
    <>
      <BrowserRouter>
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
