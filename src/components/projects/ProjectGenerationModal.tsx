import React, { useState } from 'react';
import { X, Sparkles, Plus, Loader2, BookOpen, BarChart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { type Project, useStore } from '../../store/useStore';
import axios from 'axios';

interface ProjectGenerationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddProject: (project: Omit<Project, 'id'>) => void;
}

interface SuggestedProject {
    title: string;
    subject: string;
    description: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    estimatedWeeks: number;
}

export const ProjectGenerationModal: React.FC<ProjectGenerationModalProps> = ({ isOpen, onClose, onAddProject }) => {
    const { user } = useStore();
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<SuggestedProject[]>([]);
    const [error, setError] = useState('');

    const generateProjects = async () => {
        setLoading(true);
        setError('');
        setSuggestions([]);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:5000/api/projects/ai-suggestions',
                {
                    courseName: user.department || 'Computer Science',
                    difficulty: 'mixed',
                    projectCount: 5
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data && response.data.success && Array.isArray(response.data.data)) {
                // Map the structured backend payload natively 
                const validSuggestions = response.data.data.map((item: any) => ({
                    title: item.title || 'Untitled AI Project',
                    subject: user.department || 'Computer Science', // Keep consistent visual mapping
                    description: item.description || '',
                    difficulty: item.difficulty || 'Intermediate',
                    estimatedWeeks: item.estimatedDuration ? parseInt(item.estimatedDuration.toString().replace(/\D/g, '')) || 4 : 4
                }));

                setSuggestions(validSuggestions);
            } else {
                throw new Error("Invalid response format received from AI backend");
            }

        } catch (err: any) {
            console.error("Failed to generate projects:", err);
            setError(err.response?.data?.message || err.message || "Failed to generate ideas. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Auto-generate when opened if empty
    React.useEffect(() => {
        if (isOpen && suggestions.length === 0 && !loading && !error) {
            generateProjects();
        }
    }, [isOpen]);

    const handleAdd = (suggestion: SuggestedProject) => {
        // Calculate deadline based on estimated weeks
        const deadlineDate = new Date();
        deadlineDate.setDate(deadlineDate.getDate() + (suggestion.estimatedWeeks * 7));

        onAddProject({
            title: suggestion.title,
            subject: suggestion.subject,
            description: suggestion.description,
            deadline: deadlineDate.toISOString(),
            status: 'Not Started',
            progress: 0,
            teamMembers: [],
            attachments: []
        });

        // Remove from list to avoid adding twice
        setSuggestions(prev => prev.filter(p => p !== suggestion));
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-indigo-50 to-purple-50">
                            <div className="flex items-center gap-2">
                                <Sparkles className="text-primary" size={24} />
                                <h2 className="text-xl font-semibold text-gray-900">
                                    AI Project Suggestions
                                </h2>
                            </div>
                            <button onClick={onClose} className="p-1 hover:bg-white/50 rounded-full transition-colors">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                    <Loader2 className="animate-spin text-primary" size={48} />
                                    <p className="text-gray-500 font-medium">Analyzing your courses & interests...</p>
                                </div>
                            ) : error ? (
                                <div className="text-center py-10 space-y-4">
                                    <div className="text-red-500 bg-red-50 p-3 rounded-full w-fit mx-auto">
                                        <X size={24} />
                                    </div>
                                    <p className="text-gray-600">{error}</p>
                                    <button
                                        onClick={generateProjects}
                                        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : (
                                <div className="grid gap-4">
                                    {suggestions.map((project, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="bg-white border border-gray-100 hover:border-primary/30 rounded-xl p-5 shadow-sm hover:shadow-md transition-all group"
                                        >
                                            <div className="flex justify-between items-start gap-4">
                                                <div className="space-y-2 flex-1">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-md flex items-center gap-1">
                                                            <BookOpen size={12} />
                                                            {project.subject}
                                                        </span>
                                                        <span className={cn(
                                                            "px-2 py-0.5 text-xs font-medium rounded-md flex items-center gap-1",
                                                            project.difficulty === 'Beginner' ? "bg-green-50 text-green-700" :
                                                                project.difficulty === 'Intermediate' ? "bg-orange-50 text-orange-700" :
                                                                    "bg-red-50 text-red-700"
                                                        )}>
                                                            <BarChart size={12} />
                                                            {project.difficulty}
                                                        </span>
                                                        <span className="text-xs text-gray-400">
                                                            ~{project.estimatedWeeks} weeks
                                                        </span>
                                                    </div>
                                                    <h3 className="font-semibold text-gray-900 text-lg">{project.title}</h3>
                                                    <p className="text-gray-600 text-sm leading-relaxed">
                                                        {project.description}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleAdd(project)}
                                                    className="shrink-0 p-2 bg-gray-50 text-gray-600 hover:bg-primary hover:text-white rounded-lg transition-colors"
                                                    title="Add to My Projects"
                                                >
                                                    <Plus size={20} />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}

                                    {suggestions.length === 0 && !loading && (
                                        <div className="text-center py-10 text-gray-500">
                                            No suggestions available.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t bg-gray-50 flex justify-end">
                            <button
                                onClick={generateProjects}
                                disabled={loading}
                                className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/5 rounded-lg transition-colors font-medium disabled:opacity-50"
                            >
                                <Sparkles size={18} />
                                Regenerate Ideas
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
