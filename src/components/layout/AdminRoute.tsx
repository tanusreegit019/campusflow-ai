import { Navigate, Outlet } from 'react-router-dom';

export const AdminRoute = () => {
    const token = localStorage.getItem('token');
    const storage = localStorage.getItem('campus-flow-storage-v2');

    // If no token → go to login
    if (!token || !storage) {
        return <Navigate to="/login" replace />;
    }

    const parsed = JSON.parse(storage);
    const role = parsed?.state?.user?.role;

    // If not admin → redirect to home
    if (role !== 'Admin') {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};