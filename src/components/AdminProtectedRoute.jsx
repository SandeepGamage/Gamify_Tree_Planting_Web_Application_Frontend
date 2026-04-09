import { Navigate } from 'react-router-dom';

const AdminProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
        return <Navigate to="/admin-login" replace />;
    }

    try {
        const user = JSON.parse(userStr);
        if (user.role !== 'admin') {
            // Logged in but not an admin
            return <Navigate to="/admin-login" replace />;
        }
    } catch (error) {
        // Can't parse user object
        return <Navigate to="/admin-login" replace />;
    }

    // Token exists and user is an admin
    return children;
};

export default AdminProtectedRoute;
