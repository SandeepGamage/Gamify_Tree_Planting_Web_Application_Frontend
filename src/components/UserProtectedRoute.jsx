import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const UserProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    
    // If no token, redirect to login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Return children if provided (for wrapping specific components), 
    // otherwise return Outlet (for layout wrapping)
    return children ? children : <Outlet />;
};

export default UserProtectedRoute;
