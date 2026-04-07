import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { StatCard } from '../components/dashboard/StatCard';
import { useStore } from '../store/useStore';
import { Target, FileText, Trophy, BrainCircuit } from 'lucide-react';

export default function Dashboard() {
    const navigate = useNavigate();
    const { user } = useStore();

    const [stats, setStats] = useState({
        totalNotes: 0,
        totalQuizzes: 0,
        totalFolders: 0,
        totalQuizAttempts: 0,
        averageScore: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const token = localStorage.getItem('token');

                const res = await axios.get(
                    'http://localhost:5000/api/dashboard/stats',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setStats(res.data.data);
            } catch (error) {
                console.error('Dashboard fetch error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return <div className="p-6 text-lg">Loading dashboard...</div>;
    }

    const dashboardStats = [
        {
            title: "Exam Readiness",
            value: `${stats.averageScore}%`,
            icon: Target,
            description: "Based on quiz average",
            color: "bg-blue-500"
        },
        {
            title: "AI Quizzes",
            value: stats.totalQuizAttempts.toString(),
            icon: BrainCircuit,
            description: "Completed",
            color: "bg-purple-500"
        },
        {
            title: "Active Folders",
            value: stats.totalFolders.toString(),
            icon: Trophy,
            description: "Organized workspaces",
            color: "bg-yellow-500"
        },
        {
            title: "Active Notes",
            value: stats.totalNotes.toString(),
            icon: FileText,
            description: "Stored in DB",
            color: "bg-indigo-500"
        }
    ];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8 max-w-7xl mx-auto px-4 py-6"
        >
            <h1 className="text-3xl font-bold">
                Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {dashboardStats.map((stat, i) => (
                    <div
                        key={i}
                        onClick={() => navigate('/quiz')}
                        className="cursor-pointer"
                    >
                        <StatCard {...stat} />
                    </div>
                ))}
            </div>

            {/* Note: Recent activity removed or bypassed to rely purely on stats as per endpoint design and layout */}
            <div>
                <h2 className="text-xl font-semibold mb-4">
                    Overview
                </h2>

            </div>
        </motion.div>
    );
}