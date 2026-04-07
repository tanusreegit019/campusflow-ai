import React, { useState, useEffect } from 'react';
import { X, Calendar, Users, List, Type } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type Project } from '../../store/useStore';

interface ProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (project: Omit<Project, 'id'>) => void;
    initialData?: Project;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [deadline, setDeadline] = useState('');
    const [status, setStatus] = useState<Project['status']>('Not Started');
    const [progress, setProgress] = useState(0);
    const [teamMembers, setTeamMembers] = useState('');

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setTitle(initialData.title);
                setSubject(initialData.subject);
                setDescription(initialData.description);
                setDeadline(initialData.deadline);
                setStatus(initialData.status);
                setProgress(initialData.progress);
                setTeamMembers(initialData.teamMembers.join(', '));
            } else {
                setTitle('');
                setSubject('');
                setDescription('');
                setDeadline('');
                setStatus('Not Started');
                setProgress(0);
                setTeamMembers('');
            }
        }
    }, [isOpen, initialData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Basic validation
        if (!title.trim() || !subject.trim() || !deadline) {
            alert('Please fill in all required fields');
            return;
        }

        const membersList = teamMembers.split(',').map(m => m.trim()).filter(Boolean);

        onSave({
            title,
            subject,
            description,
            deadline,
            status,
            progress,
            teamMembers: membersList,
            attachments: initialData?.attachments || []
        });
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden"
                    >
                        <div className="flex items-center justify-between p-4 border-b bg-gray-50/50">
                            <h2 className="text-lg font-semibold text-gray-900">
                                {initialData ? 'Edit Project' : 'New Project'}
                            </h2>
                            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            {/* Title */}
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Project Title</label>
                                <div className="relative">
                                    <Type className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        placeholder="e.g., AI Research Paper"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Subject */}
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Subject / Course</label>
                                <div className="relative">
                                    <List className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        placeholder="e.g., Computer Science 101"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Status & Progress */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Status</label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as any)}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                                    >
                                        <option value="Not Started">Not Started</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Progress ({progress}%)</label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={progress}
                                        onChange={(e) => setProgress(Number(e.target.value))}
                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary mt-3"
                                    />
                                </div>
                            </div>

                            {/* Deadline */}
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Deadline</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="datetime-local"
                                        value={deadline}
                                        onChange={(e) => setDeadline(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Team Members */}
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Team Members (comma separated)</label>
                                <div className="relative">
                                    <Users className="absolute left-3 top-3 text-gray-400" size={18} />
                                    <textarea
                                        value={teamMembers}
                                        onChange={(e) => setTeamMembers(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-h-[80px] resize-none"
                                        placeholder="Alice, Bob, Charlie..."
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-h-[100px]"
                                    placeholder="Project details..."
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25 font-medium"
                                >
                                    {initialData ? 'Update Project' : 'Create Project'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
