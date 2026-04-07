import { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, Star, User } from 'lucide-react';

const AdminFeedback = () => {
    const [feedbacks, setFeedbacks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeedback = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:5000/api/admin/feedback', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.data.success) {
                    setFeedbacks(response.data.feedbacks);
                }
            } catch (error) {
                console.error("Error fetching feedback:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFeedback();
    }, []);

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading feedback...</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Feedback</h1>
                <p className="text-gray-500 dark:text-gray-400">Review and manage support requests and suggestions</p>
            </div>

            <div className="grid gap-6">
                {feedbacks.map((item, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600 dark:text-indigo-400">
                                    <User size={20} />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-900 dark:text-white">{item.name}</h4>
                                    <p className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-1 rounded-lg">
                                <Star size={14} className="text-yellow-500 fill-yellow-500" />
                                <span className="text-sm font-medium text-yellow-700 dark:text-yellow-400">{item.rating || 5}</span>
                            </div>
                        </div>

                        <div className="pl-12">
                            <div className="mb-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                    General
                                </span>
                            </div>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                {item.message}
                            </p>
                        </div>
                    </div>
                ))}

                {feedbacks.length === 0 && (
                    <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                        <MessageSquare size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">No Feedback Yet</h3>
                        <p className="text-gray-500">Wait for students to submit feedback forms.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminFeedback;
