import React, { useState, useEffect } from 'react';
import { X, Clock, MapPin, User, BookOpen, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type ClassSession } from '../../store/useStore';
import { cn } from '../../lib/utils';

interface ClassModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (session: Omit<ClassSession, 'id' | 'reminder'>) => void;
    initialData?: ClassSession;
    existingClasses?: ClassSession[]; // For conflict detection
}

const COLORS = [
    { label: 'Blue', value: 'bg-blue-100 border-blue-200 text-blue-700' },
    { label: 'Green', value: 'bg-green-100 border-green-200 text-green-700' },
    { label: 'Purple', value: 'bg-purple-100 border-purple-200 text-purple-700' },
    { label: 'Orange', value: 'bg-orange-100 border-orange-200 text-orange-700' },
    { label: 'Red', value: 'bg-red-100 border-red-200 text-red-700' },
    { label: 'Teal', value: 'bg-teal-100 border-teal-200 text-teal-700' },
    { label: 'Indigo', value: 'bg-indigo-100 border-indigo-200 text-indigo-700' },
    { label: 'Pink', value: 'bg-pink-100 border-pink-200 text-pink-700' },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const ClassModal: React.FC<ClassModalProps> = ({ isOpen, onClose, onSave, initialData, existingClasses = [] }) => {
    const [formData, setFormData] = useState({
        subject: '',
        faculty: '',
        room: '',
        day: 'Monday',
        startTime: '09:00',
        endTime: '10:00',
        color: COLORS[0].value
    });
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (initialData) {
            setFormData({
                subject: initialData.subject,
                faculty: initialData.faculty,
                room: initialData.room,
                day: initialData.day,
                startTime: initialData.startTime,
                endTime: initialData.endTime,
                color: initialData.color
            });
        } else {
            setFormData({
                subject: '',
                faculty: '',
                room: '',
                day: 'Monday',
                startTime: '09:00',
                endTime: '10:00',
                color: COLORS[0].value
            });
        }
        setError(null);
    }, [initialData, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Basic validation
        if (!formData.subject || !formData.faculty || !formData.room) {
            setError("All fields are required.");
            return;
        }

        if (formData.startTime >= formData.endTime) {
            setError("End time must be after start time.");
            return;
        }

        // Overlap detection
        const hasOverlap = existingClasses.some(cls => {
            if (cls.day !== formData.day) return false;
            if (initialData && cls.id === initialData.id) return false; // Ignore self when editing

            const start = cls.startTime;
            const end = cls.endTime;
            const newStart = formData.startTime;
            const newEnd = formData.endTime;

            return (newStart >= start && newStart < end) ||
                (newEnd > start && newEnd <= end) ||
                (newStart <= start && newEnd >= end);
        });

        if (hasOverlap) {
            setError("This time slot overlaps with another class.");
            return;
        }

        onSave(formData);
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
                        className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden transition-colors duration-300"
                    >
                        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{initialData ? 'Edit Class' : 'Add New Class'}</h2>
                            <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-4 space-y-4">
                            {error && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm flex items-center gap-2">
                                    <AlertCircle size={16} />
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
                                <div className="relative">
                                    <BookOpen className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full pl-10 pr-3 py-2 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                                        placeholder="e.g. Advanced Calculus"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Faculty</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            value={formData.faculty}
                                            onChange={(e) => setFormData({ ...formData, faculty: e.target.value })}
                                            className="w-full pl-10 pr-3 py-2 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                                            placeholder="Dr. Smith"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Room</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            value={formData.room}
                                            onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                                            className="w-full pl-10 pr-3 py-2 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                                            placeholder="Room 304"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Day</label>
                                <select
                                    value={formData.day}
                                    onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                                    className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                    {DAYS.map(day => (
                                        <option key={day} value={day}>{day}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Start Time</label>
                                    <div className="relative">
                                        <Clock className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                        <input
                                            type="time"
                                            value={formData.startTime}
                                            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                            className="w-full pl-10 pr-3 py-2 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">End Time</label>
                                    <div className="relative">
                                        <Clock className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                        <input
                                            type="time"
                                            value={formData.endTime}
                                            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                            className="w-full pl-10 pr-3 py-2 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Color Tag</label>
                                <div className="flex gap-2 flex-wrap">
                                    {COLORS.map((color) => (
                                        <button
                                            key={color.label}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, color: color.value })}
                                            className={cn(
                                                "w-8 h-8 rounded-full border-2 transition-all",
                                                color.value.split(' ')[0], // Get bg color class
                                                formData.color === color.value ? "border-gray-900 dark:border-white scale-110" : "border-transparent"
                                            )}
                                            title={color.label}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                                >
                                    {initialData ? 'Save Changes' : 'Add Class'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
