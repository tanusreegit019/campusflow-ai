import {
    Users, FileText, CheckCircle, BookOpen, MessageSquare,
    TrendingUp, ArrowUpRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import axios from 'axios';

const StatCard = ({ icon: Icon, label, value, color, trend }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
    >
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${color}`}>
                <Icon size={24} className="text-white" />
            </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="text-green-500 flex items-center gap-1 font-medium">
                <TrendingUp size={16} /> {trend}
            </span>
            <span className="text-gray-400">vs last month</span>
        </div>
    </motion.div>
);

const AdminDashboard = () => {
    // We only need to store the data object now.
    const [data, setData] = useState({
        totalStudents: 0,
        totalNotes: 0,
        totalQuizzes: 0, // Maps to totalQuizAttempts
        totalCourses: 0,
        totalFeedback: 0,
        recentUsers: [] as any[]
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:5000/api/admin/dashboard', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.data.success) {
                    const dashboardData = response.data.data;
                    setData({
                        totalStudents: dashboardData.totalStudents,
                        totalNotes: dashboardData.totalNotes,
                        totalQuizzes: dashboardData.totalQuizAttempts,
                        totalCourses: dashboardData.totalCourses,
                        totalFeedback: dashboardData.totalFeedback,
                        recentUsers: dashboardData.recentUsers
                    });
                }
            } catch (error) {
                console.error("Error fetching admin dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const stats = [
        { icon: Users, label: 'Total Students', value: data.totalStudents, color: 'bg-indigo-500', trend: '+12%' },
        { icon: FileText, label: 'Notes Generated', value: data.totalNotes, color: 'bg-blue-500', trend: '+8%' },
        { icon: CheckCircle, label: 'Quizzes Attempted', value: data.totalQuizzes, color: 'bg-emerald-500', trend: '+24%' },
        { icon: BookOpen, label: 'Courses Active', value: data.totalCourses, color: 'bg-orange-500', trend: '+0%' },
        { icon: MessageSquare, label: 'Feedback Received', value: data.totalFeedback, color: 'bg-pink-500', trend: '+5%' },
    ];

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading dashboard data...</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
                <p className="text-gray-500 dark:text-gray-400">Welcome back, Admin! Here's what's happening today.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stats.map((stat, index) => (
                    <StatCard key={index} {...stat} />
                ))}
            </div>

            {/* Additional Sections can go here (Recent Activity, Charts, etc.) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-gray-900 dark:text-white">Recent Registrations</h3>
                        <button className="text-indigo-600 text-sm font-medium hover:underline flex items-center gap-1">
                            View All <ArrowUpRight size={16} />
                        </button>
                    </div>
                    <div className="space-y-4">
                        {data.recentUsers.map((user, i) => (
                            <div key={i} className="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0">
                                <img src={user.avatar || "https://ui-avatars.com/api/?name=" + encodeURIComponent(user.name)} className="w-10 h-10 rounded-full" alt="" />
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                                    <p className="text-sm text-gray-500">{user.email} • {user.role}</p>
                                </div>
                                <div className="ml-auto text-xs text-gray-400">
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                        {data.recentUsers.length === 0 && (
                            <p className="text-gray-500 text-center py-4">No recent registrations</p>
                        )}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl shadow-lg p-6 text-white">
                    <h3 className="font-bold text-xl mb-2">System Status</h3>
                    <p className="text-indigo-100 mb-6">All systems are running smoothly. Database backups are scheduled for 02:00 AM.</p>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                            <span>Server Load</span>
                            <span>24%</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2">
                            <div className="bg-white rounded-full h-2" style={{ width: '24%' }} />
                        </div>

                        <div className="flex items-center justify-between text-sm mt-4">
                            <span>Memory Usage</span>
                            <span>45%</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2">
                            <div className="bg-white rounded-full h-2" style={{ width: '45%' }} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
