import { Navigate, Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useStore } from '../../store/useStore';

export const ProtectedRoute = () => {
    const token = localStorage.getItem('token');
    const { logout } = useStore();

    useEffect(() => {
        if (!token) {
            logout();
        }
    }, [token, logout]);

    // If no token → redirect to login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    const storage = localStorage.getItem('campus-flow-storage-v2');
    let role = '';
    if (storage) {
        try {
            role = JSON.parse(storage)?.state?.user?.role;
        } catch (e) { }
    }

    // Prevent admins from accessing student routes
    if (role === 'Admin') {
        return <Navigate to="/admin" replace />;
    }

    // If token exists → allow access
    return <Outlet />;
};