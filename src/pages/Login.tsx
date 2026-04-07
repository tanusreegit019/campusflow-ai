import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LogIn,
    ArrowRight,
    User,
    Lock,
    AlertCircle,
    GraduationCap,
    Shield,
    ChevronLeft
} from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const login = useStore((state) => state.login);

    const [view, setView] = useState<'selection' | 'login'>('selection');
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [loginRole, setLoginRole] = useState<'student' | 'admin'>('student');

    // 🔐 Redirect if token already exists
    useEffect(() => {
        const token = localStorage.getItem('token');
        const storage = localStorage.getItem('campus-flow-storage-v2');
        let role = '';
        if (storage) {
            try {
                role = JSON.parse(storage)?.state?.user?.role;
            } catch (e) { }
        }

        if (token) {
            navigate(role === 'Admin' ? '/admin' : '/dashboard');
        }
    }, [navigate]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const endpoint = loginRole === 'admin'
                ? 'http://localhost:5000/api/admin/login'
                : 'http://localhost:5000/api/users/login';

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: identifier,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            const userData = data.user;
            const isAdminUser = userData.role === 'Admin';

            if (loginRole === 'admin' && !isAdminUser) {
                throw new Error('Access Denied: Not an Admin Account');
            }

            // Save token
            localStorage.setItem('token', data.token);

            // Save user to store
            login({
                name: userData.name,
                email: userData.email,
                role: userData.role,
                isAdmin: isAdminUser,
                isAuthenticated: true
            });

            navigate(isAdminUser ? '/admin' : '/dashboard');

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-primary text-white">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-blue-900/90 z-10" />
                <img
                    src="https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?q=80&w=2070&auto=format&fit=crop"
                    alt="Library"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="relative z-20 flex flex-col justify-between h-full p-16">
                    <div>
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                                <LogIn size={24} />
                            </div>
                            <span className="text-2xl font-bold tracking-tight">CampusFlow</span>
                        </div>
                        <h1 className="text-5xl font-bold leading-tight mb-6">
                            Welcome Back,<br />Scholar!
                        </h1>
                    </div>
                </div>
            </div>

            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
                <AnimatePresence mode="wait">
                    {view === 'selection' ? (
                        <motion.div
                            key="selection"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="w-full max-w-md"
                        >
                            <div className="text-center mb-10">
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome Back</h2>
                                <p className="text-gray-500 dark:text-gray-400 mt-2">
                                    Choose your portal to continue
                                </p>
                            </div>

                            <div className="space-y-4">
                                <button
                                    onClick={() => { setLoginRole('student'); setView('login'); }}
                                    className="w-full p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg flex items-center gap-6"
                                >
                                    <GraduationCap size={32} />
                                    <div>
                                        <h3 className="text-xl font-bold">Student Portal</h3>
                                    </div>
                                    <ArrowRight className="ml-auto" />
                                </button>

                                <button
                                    onClick={() => { setLoginRole('admin'); setView('login'); }}
                                    className="w-full p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg flex items-center gap-6"
                                >
                                    <Shield size={32} />
                                    <div>
                                        <h3 className="text-xl font-bold">Admin Portal</h3>
                                    </div>
                                    <ArrowRight className="ml-auto" />
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="login"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="w-full max-w-md"
                        >
                            <button
                                onClick={() => setView('selection')}
                                className="flex items-center gap-2 text-sm mb-6"
                            >
                                <ChevronLeft size={16} />
                                Back
                            </button>

                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-bold">
                                    {loginRole === 'admin' ? 'Admin Login' : 'Student Login'}
                                </h2>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {error && (
                                    <div className="bg-red-100 text-red-600 p-3 rounded flex items-center gap-2 text-sm">
                                        <AlertCircle size={16} />
                                        {error}
                                    </div>
                                )}

                                <div className="relative">
                                    <User className="absolute left-3 top-3 text-gray-400" size={20} />
                                    <input
                                        type="email"
                                        required
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border"
                                        placeholder="Enter your Email"
                                        value={identifier}
                                        onChange={(e) => setIdentifier(e.target.value)}
                                    />
                                </div>

                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                                    <input
                                        type="password"
                                        required
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border"
                                        placeholder="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-primary text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
                                >
                                    {isLoading ? 'Processing...' : (
                                        <>
                                            Sign In <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                            </form>

                            {loginRole === 'student' && (
                                <p className="text-center mt-6">
                                    Don't have an account?{' '}
                                    <Link to="/signup" className="text-primary font-semibold">
                                        Create Account
                                    </Link>
                                </p>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Login;