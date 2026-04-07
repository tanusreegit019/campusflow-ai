import { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, BookOpen, Brain } from 'lucide-react';

const AdminActivity = () => {
    const [activities, setActivities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:5000/api/admin/activity', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.data.success) {
                    setActivities(response.data.activities);
                }
            } catch (error) {
                console.error("Error fetching activities:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
    }, []);

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading activities...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Activity Log</h1>
                    <p className="text-gray-500 dark:text-gray-400">Monitor student activities and system usage</p>
                </div>
                <div className="flex bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border border-gray-200 dark:border-gray-700">
                    {['all', 'quiz', 'note', 'plan'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f
                                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                                : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Recent Actions</h3>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {activities
                        .filter(a => filter === 'all' || a.type === filter)
                        .map((activity, index) => (
                            <div key={index} className="p-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                <div className={`p-3 rounded-xl ${activity.type === 'quiz' ? 'bg-purple-100 text-purple-600' :
                                    activity.type === 'note' ? 'bg-blue-100 text-blue-600' :
                                        'bg-green-100 text-green-600'
                                    }`}>
                                    {activity.type === 'quiz' ? <Brain size={20} /> :
                                        activity.type === 'note' ? <BookOpen size={20} /> :
                                            <Clock size={20} />}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900 dark:text-white">{activity.title}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                            {activity.user?.name || "Unknown"}
                                        </p>
                                        <span className="text-gray-300 dark:text-gray-600">•</span>
                                        <p className="text-xs text-gray-500">
                                            {new Date(activity.timestamp).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-sm px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 capitalize">
                                    {activity.type}
                                </div>
                            </div>
                        ))}
                    {activities.length === 0 && (
                        <div className="p-8 text-center text-gray-500">
                            No recent activity found.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminActivity;
