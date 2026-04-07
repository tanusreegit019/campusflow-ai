import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Star, User, MessageSquare, ThumbsUp, AlertCircle, CheckCircle2, Loader2, Bug, Lightbulb, Heart, HelpCircle, Palette } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useToast } from '../store/useToastStore';
import axios from 'axios';

const categories = [
    { id: 'General Feedback', label: 'General Feedback', icon: Heart },
    { id: 'Report a Bug', label: 'Report a Bug', icon: Bug },
    { id: 'Feature Request', label: 'Feature Request', icon: Lightbulb },
    { id: 'UI/UX Improvements', label: 'UI/UX Improvements', icon: Palette },
    { id: 'Other', label: 'Other', icon: HelpCircle },
];

const Feedback = () => {
    const { user } = useStore();
    const { addToast } = useToast();
    const [feedbacks, setFeedbacks] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        category: '',
        rating: 0,
        comment: '',
        isAnonymous: false,
    });
    const [errors, setErrors] = useState<{ category?: string; rating?: string; comment?: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // Initial Fetch
    const fetchFeedbacks = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/feedback/my', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFeedbacks(response.data.data);
        } catch (error) {
            console.error('Failed to load feedback', error);
        }
    };

    React.useEffect(() => {
        fetchFeedbacks();
    }, []);

    // Character limit
    const MAX_CHARS = 500;

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!formData.category) newErrors.category = 'Please select a category';
        if (formData.rating === 0) newErrors.rating = 'Please verify your rating';
        if (formData.comment.length < 10) newErrors.comment = 'Feedback must be at least 10 characters';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const payload = {
                name: formData.isAnonymous ? 'Anonymous Student' : (user?.name || 'Student'),
                email: formData.isAnonymous ? 'anonymous@campusflow.ai' : (user?.email || 'student@campusflow.ai'),
                message: `[${formData.category}] ${formData.comment}`,
                rating: formData.rating
            };

            await axios.post('http://localhost:5000/api/feedback', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setIsSuccess(true);
            setFormData({ category: '', rating: 0, comment: '', isAnonymous: false });
            fetchFeedbacks(); // refresh list

            setTimeout(() => setIsSuccess(false), 5000);
        } catch (error: any) {
            console.error('Failed to submit feedback:', error);
            addToast(error.response?.data?.message || 'Failed to submit feedback', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen p-6 max-w-7xl mx-auto space-y-8 bg-background transition-colors duration-300">
            <header className="space-y-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Website Feedback</h1>
                <p className="text-gray-500 dark:text-gray-400">We value your input! Help us improve CampusFlow AI.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Feedback Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-card p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm sticky top-6 transition-colors duration-300">
                        <AnimatePresence mode='wait'>
                            {isSuccess ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="text-center py-12 space-y-4"
                                >
                                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Thank You!</h3>
                                    <p className="text-gray-500 dark:text-gray-400">Your feedback has been submitted successfully.</p>
                                    <button
                                        onClick={() => setIsSuccess(false)}
                                        className="mt-4 px-6 py-2 bg-gray-100 dark:bg-muted text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-muted/80 transition-colors font-medium"
                                    >
                                        Send Another
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.form
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onSubmit={handleSubmit}
                                    className="space-y-6"
                                >
                                    {/* Category */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                                        <div className="grid grid-cols-1 gap-2">
                                            {categories.map((cat) => (
                                                <button
                                                    key={cat.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setFormData({ ...formData, category: cat.id });
                                                        setErrors({ ...errors, category: undefined });
                                                    }}
                                                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${formData.category === cat.id
                                                        ? 'border-primary bg-primary/5 dark:bg-primary/20 text-primary ring-1 ring-primary'
                                                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-600 dark:text-gray-300'
                                                        }`}
                                                >
                                                    <cat.icon size={18} />
                                                    <span className="text-sm font-medium">{cat.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                        {errors.category && (
                                            <p className="text-red-500 text-xs flex items-center gap-1">
                                                <AlertCircle size={12} /> {errors.category}
                                            </p>
                                        )}
                                    </div>

                                    {/* Rating */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Rating</label>
                                        <div className="flex gap-2">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => {
                                                        setFormData({ ...formData, rating: star });
                                                        setErrors({ ...errors, rating: undefined });
                                                    }}
                                                    className={`p-2 rounded-lg transition-transform hover:scale-110 ${formData.rating >= star ? 'text-yellow-400' : 'text-gray-200 dark:text-muted-foreground/20'
                                                        }`}
                                                >
                                                    <Star size={28} fill={formData.rating >= star ? "currentColor" : "none"} />
                                                </button>
                                            ))}
                                        </div>
                                        {errors.rating && (
                                            <p className="text-red-500 text-xs flex items-center gap-1">
                                                <AlertCircle size={12} /> {errors.rating}
                                            </p>
                                        )}
                                    </div>

                                    {/* Comment */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Your Feedback
                                            <span className="ml-2 text-xs text-gray-400 dark:text-gray-500 font-normal">
                                                ({formData.comment.length}/{MAX_CHARS})
                                            </span>
                                        </label>
                                        <textarea
                                            value={formData.comment}
                                            onChange={(e) => {
                                                if (e.target.value.length <= MAX_CHARS) {
                                                    setFormData({ ...formData, comment: e.target.value });
                                                    setErrors({ ...errors, comment: undefined });
                                                }
                                            }}
                                            placeholder="Tell us what you think..."
                                            className={`w-full p-3 rounded-xl border bg-gray-50 dark:bg-muted focus:bg-white dark:focus:bg-card text-gray-900 dark:text-white transition-all outline-none min-h-[120px] resize-none ${errors.comment
                                                ? 'border-red-200 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                                                : 'border-gray-200 dark:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20'
                                                }`}
                                        />
                                        {errors.comment && (
                                            <p className="text-red-500 text-xs flex items-center gap-1">
                                                <AlertCircle size={12} /> {errors.comment}
                                            </p>
                                        )}
                                    </div>

                                    {/* Anonymous Toggle */}
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-muted/50 rounded-xl border border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${formData.isAnonymous ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400' : 'bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400'}`}>
                                                <User size={18} />
                                            </div>
                                            <div className="text-sm">
                                                <p className="font-medium text-gray-900 dark:text-white">Stay Anonymous</p>
                                                <p className="text-gray-500 dark:text-gray-400 text-xs">Hide your name from public view</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, isAnonymous: !formData.isAnonymous })}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${formData.isAnonymous ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
                                                }`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${formData.isAnonymous ? 'left-7' : 'left-1'
                                                }`} />
                                        </button>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full py-3 px-4 bg-gray-900 dark:bg-primary dark:text-white hover:bg-gray-800 dark:hover:bg-primary/90 text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-xl focus:ring-2 focus:ring-gray-900 dark:focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-gray-900 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            <>
                                                <Send size={18} />
                                                Submit Feedback
                                            </>
                                        )}
                                    </button>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Recent Feedback Display */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <MessageSquare className="text-primary" />
                            Recent Feedback
                        </h2>
                        <span className="text-sm text-gray-500 dark:text-gray-400">Showing {feedbacks.length} entries</span>
                    </div>

                    {feedbacks.length === 0 ? (
                        <div className="text-center py-20 bg-gray-50/50 dark:bg-card/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                            <MessageSquare size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No feedback yet</h3>
                            <p className="text-gray-500 dark:text-gray-400">Be the first to share your thoughts!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {feedbacks.map((item, idx) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-white dark:bg-card p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.name === 'Anonymous Student' ? 'bg-gray-100 dark:bg-muted text-gray-500 dark:text-gray-400' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                                                }`}>
                                                {item.name === 'Anonymous Student' ? <User size={20} /> : <span className="font-bold">{item.name[0]}</span>}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white text-sm">
                                                    {item.name}
                                                </p>
                                                <p className="text-xs text-gray-400 dark:text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-0.5">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    size={14}
                                                    className={i < (item.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 dark:text-gray-700'}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium mb-3 ${item.message.startsWith('[Report a Bug]') ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                                        item.message.startsWith('[Feature Request]') ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                                            'bg-gray-100 dark:bg-muted text-gray-600 dark:text-gray-300'
                                        }`}>
                                        {item.message.match(/\[(.*?)\]/)?.[1] || 'General Feedback'}
                                    </span>

                                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                        "{item.message.replace(/\[.*?\]\s*/, '')}"
                                    </p>

                                    <div className="mt-4 pt-4 border-t border-gray-50 dark:border-border flex justify-end">
                                        <button className="text-xs text-gray-400 hover:text-primary flex items-center gap-1 transition-colors">
                                            <ThumbsUp size={14} /> Helpful
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Feedback;
