import { useState, useEffect } from 'react';
import { X, Save, User as UserIcon, BookOpen, MapPin, Mail, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import type { UserProfile } from '../../store/useStore';
import { useToast } from '../../store/useToastStore';
import axios from 'axios';
import { useStore } from '../../store/useStore';

interface EditProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: UserProfile;
}

export function EditProfileModal({ isOpen, onClose, user }: EditProfileModalProps) {
    const { addToast } = useToast();
    const { updateUser } = useStore();
    const [formData, setFormData] = useState<Partial<UserProfile>>({});

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            setFormData({
                name: user.name,
                role: user.role,
                university: user.university,
                email: user.email,
                location: user.location,
                semester: user.semester,
                bio: user.bio || ''
            });
        }
    }, [isOpen, user]);

    const handleChange = (field: keyof UserProfile | 'bio', value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('token');
            const payload = {
                name: formData.name,
                bio: formData.bio,
                location: formData.location,
                university: formData.university,
                semester: formData.semester
                // Notice we do NOT send email or role, since they aren't meant to be updated through here
            };

            const response = await axios.put('http://localhost:5000/api/users/me', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                updateUser(response.data.data);
                addToast("Profile updated successfully!", "success");
                onClose();
            }
        } catch (error: any) {
            console.error("Failed to update profile", error);
            addToast(error.response?.data?.message || "Failed to update profile", "error");
        }
    };

    if (!isOpen) return null;

    return createPortal(
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-border bg-card">
                        <div>
                            <h3 className="font-bold text-xl">Edit Profile</h3>
                            <p className="text-sm text-muted-foreground">Update your personal information</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Form Content */}
                    <div className="p-6 overflow-y-auto">
                        <form id="edit-profile-form" onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">

                            {/* Name */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <UserIcon size={16} className="text-primary" /> Full Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.name || ''}
                                    onChange={(e) => handleChange('name', e.target.value)}
                                    className="w-full px-3 py-2 bg-muted/30 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    placeholder="Your Name"
                                    required
                                />
                            </div>

                            {/* Bio */}
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <BookOpen size={16} className="text-primary" /> Bio
                                </label>
                                <textarea
                                    value={formData.bio || ''}
                                    onChange={(e) => handleChange('bio', e.target.value)}
                                    className="w-full px-3 py-2 bg-muted/30 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none h-20"
                                    placeholder="Tell us about yourself..."
                                />
                            </div>

                            {/* Role (Read only) */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <GraduationCap size={16} className="text-primary" /> Role / Title
                                </label>
                                <input
                                    type="text"
                                    value={formData.role || ''}
                                    onChange={(e) => handleChange('role', e.target.value)}
                                    className="w-full px-3 py-2 bg-muted/30 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    placeholder="e.g. Student"
                                    required
                                />
                            </div>

                            {/* University */}
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <BookOpen size={16} className="text-primary" /> University
                                </label>
                                <input
                                    type="text"
                                    value={formData.university || ''}
                                    onChange={(e) => handleChange('university', e.target.value)}
                                    className="w-full px-3 py-2 bg-muted/30 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    placeholder="University Name"
                                />
                            </div>

                            {/* Email (Read only) */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Mail size={16} className="text-primary" /> Email
                                </label>
                                <input
                                    type="email"
                                    value={formData.email || ''}
                                    className="w-full px-3 py-2 bg-muted/10 border border-border rounded-lg text-muted-foreground outline-none cursor-not-allowed"
                                    placeholder="email@example.com"
                                    disabled
                                />
                            </div>

                            {/* Location */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <MapPin size={16} className="text-primary" /> Location
                                </label>
                                <input
                                    type="text"
                                    value={formData.location || ''}
                                    onChange={(e) => handleChange('location', e.target.value)}
                                    className="w-full px-3 py-2 bg-muted/30 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    placeholder="City, Country"
                                />
                            </div>

                            {/* Semester */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <BookOpen size={16} className="text-primary" /> Current Semester
                                </label>
                                <input
                                    type="text"
                                    value={formData.semester || ''}
                                    onChange={(e) => handleChange('semester', e.target.value)}
                                    className="w-full px-3 py-2 bg-muted/30 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    placeholder="e.g. Semester 6"
                                />
                            </div>

                        </form>
                    </div>

                    {/* Footer / Actions */}
                    <div className="p-6 border-t border-border bg-muted/10 flex justify-end gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            form="edit-profile-form"
                            className="px-6 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 shadow-lg shadow-primary/20"
                        >
                            <Save size={16} /> Save Changes
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>,
        document.body
    );
}
