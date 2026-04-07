import { useState } from 'react';
import {
    MapPin,
    Mail,
    BookOpen,
    Award,
    Trophy,
    Star,
    Edit3,
    Camera
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { useToast } from '../store/useToastStore';
import { allAchievements } from '../data/achievements';
import { cn } from '../lib/utils';
import { ImageSelector } from '../components/profile/ImageSelector';
import { EditProfileModal } from '../components/profile/EditProfileModal';
import axios from 'axios';
import { useEffect } from 'react';

export default function Profile() {
    const { user, updateUser } = useStore();
    const { addToast } = useToast();
    const [showAvatarSelector, setShowAvatarSelector] = useState(false);
    const [showCoverSelector, setShowCoverSelector] = useState(false);
    const [showEditProfile, setShowEditProfile] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;

                const response = await axios.get('http://localhost:5000/api/users/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.data && response.data.success) {
                    updateUser(response.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch user profile", error);
            }
        };

        fetchProfile();
    }, [updateUser]);

    const handleAvatarUpdate = async (newAvatar: string) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put('http://localhost:5000/api/users/me',
                { avatar: newAvatar },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success) {
                updateUser(response.data.data);
                addToast("Avatar updated successfully", "success");
            }
        } catch (error) {
            console.error("Failed to update avatar", error);
            addToast("Failed to update avatar", "error");
        }
    };

    const handleCoverUpdate = async (newCover: string) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put('http://localhost:5000/api/users/me',
                { coverImage: newCover },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success) {
                updateUser(response.data.data);
                addToast("Cover image updated successfully", "success");
            }
        } catch (error) {
            console.error("Failed to update cover image", error);
            addToast("Failed to update cover image", "error");
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header Card */}
            <div className="relative bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
                {/* Cover Image */}
                <div className="h-48 relative group">
                    <img
                        src={user.coverImage || "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=1000"}
                        alt="Cover"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                    <button
                        onClick={() => setShowCoverSelector(true)}
                        className="absolute top-4 right-4 bg-black/30 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium hover:bg-black/50 transition-colors flex items-center gap-2"
                    >
                        <Edit3 size={14} /> Edit Cover
                    </button>
                </div>

                {/* Profile Info */}
                <div className="px-8 pb-8 relative">
                    <div className="flex flex-col md:flex-row items-end md:items-center justify-between -mt-16 mb-6 gap-6">
                        <div className="flex items-end gap-6">
                            <div
                                className="relative group cursor-pointer"
                                onClick={() => setShowAvatarSelector(true)}
                            >
                                <div className="w-32 h-32 rounded-3xl border-4 border-card bg-white shadow-lg overflow-hidden flex items-center justify-center text-4xl font-bold text-gray-400">
                                    {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0)}
                                </div>
                                <div className="absolute inset-0 bg-black/40 rounded-3xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Camera className="text-white" size={24} />
                                </div>
                            </div>
                            <div className="mb-2">
                                <h1
                                    className="text-3xl font-bold flex items-center gap-2 cursor-pointer hover:text-primary transition-colors"
                                    onClick={() => setShowEditProfile(true)}
                                    title="Click to edit profile"
                                >
                                    {user.name}
                                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">PRO</span>
                                </h1>
                                <p className="text-muted-foreground font-medium flex items-center gap-2">
                                    <span
                                        className="cursor-pointer hover:text-foreground hover:underline decoration-dashed underline-offset-4"
                                        onClick={() => setShowEditProfile(true)}
                                        title="Click to edit role"
                                    >
                                        {user.role}
                                    </span>
                                    •
                                    <span
                                        className="cursor-pointer hover:text-foreground hover:underline decoration-dashed underline-offset-4"
                                        onClick={() => setShowEditProfile(true)}
                                        title="Click to edit university"
                                    >
                                        {user.university}
                                    </span>
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3 mb-2">
                            <button
                                onClick={() => setShowEditProfile(true)}
                                className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:scale-105 transition-all active:scale-95"
                            >
                                Edit Profile
                            </button>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 pt-6 border-t border-border">
                        <div
                            className="flex items-center gap-3 text-muted-foreground group hover:text-primary transition-colors cursor-pointer"
                            onClick={() => setShowEditProfile(true)}
                            title="Click to edit email"
                        >
                            <div className="p-2 bg-muted rounded-lg group-hover:bg-primary/10 transition-colors">
                                <Mail size={18} />
                            </div>
                            <span className="text-sm">{user.email}</span>
                        </div>
                        <div
                            className="flex items-center gap-3 text-muted-foreground group hover:text-primary transition-colors cursor-pointer"
                            onClick={() => setShowEditProfile(true)}
                            title="Click to edit location"
                        >
                            <div className="p-2 bg-muted rounded-lg group-hover:bg-primary/10 transition-colors">
                                <MapPin size={18} />
                            </div>
                            <span className="text-sm">{user.location}</span>
                        </div>
                        <div
                            className="flex items-center gap-3 text-muted-foreground group hover:text-primary transition-colors cursor-pointer"
                            onClick={() => setShowEditProfile(true)}
                            title="Click to edit semester"
                        >
                            <div className="p-2 bg-muted rounded-lg group-hover:bg-primary/10 transition-colors">
                                <BookOpen size={18} />
                            </div>
                            <span className="text-sm">{user.semester}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Left Column */}
                <div className="space-y-8">
                    {/* Bio/Interests */}
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                        <h3 className="font-bold flex items-center gap-2 mb-4">
                            <Star className="text-yellow-500" size={20} /> Interests
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {user.interests.map(interest => (
                                <span
                                    key={interest}
                                    className="px-3 py-1 bg-muted rounded-lg text-xs font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer group relative"
                                    onClick={() => {
                                        if (confirm(`Remove interest "${interest}"?`)) {
                                            updateUser({ interests: user.interests.filter(i => i !== interest) });
                                            addToast(`Removed interest: ${interest}`, 'info');
                                        }
                                    }}
                                    title="Click to remove"
                                >
                                    {interest}
                                </span>
                            ))}
                            <button
                                onClick={() => {
                                    const newInterest = prompt("Add Interest:");
                                    if (newInterest) {
                                        updateUser({ interests: [...user.interests, newInterest] });
                                        addToast('Interest added', 'success');
                                    }
                                }}
                                className="px-3 py-1 border border-dashed border-border rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
                            >
                                + Add
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                        <h3 className="font-bold flex items-center gap-2 mb-4">
                            <Award className="text-blue-500" size={20} /> Progress
                        </h3>
                        <div className="space-y-4">
                            {user.stats.map(stat => (
                                <div key={stat.label}>
                                    <div className="flex justify-between text-xs font-medium mb-1.5">
                                        <span>{stat.label}</span>
                                        <span>{stat.value}%</span>
                                    </div>
                                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${stat.color} transition-all duration-1000`}
                                            style={{ width: `${stat.value}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="md:col-span-2 space-y-8">
                    {/* Achievements */}
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                        <h3 className="font-bold flex items-center gap-2 mb-6">
                            <Trophy className="text-amber-500" size={20} /> Achievements
                        </h3>

                        <div className="grid grid-cols-2 gap-4">
                            {allAchievements.map((achievement) => {
                                const isUnlocked = user.unlockedAchievementIds?.includes(achievement.id);
                                return (
                                    <div
                                        key={achievement.id}
                                        className={cn(
                                            "flex items-start gap-4 p-4 border rounded-xl transition-all relative overflow-hidden",
                                            isUnlocked
                                                ? "bg-card border-border hover:border-primary/50 shadow-sm"
                                                : "bg-muted/30 border-transparent opacity-60 grayscale hover:opacity-100 hover:grayscale-0"
                                        )}
                                    >
                                        <div className={cn(
                                            "text-2xl p-3 rounded-xl transition-transform",
                                            isUnlocked ? achievement.color : "bg-muted text-muted-foreground"
                                        )}>
                                            <achievement.icon size={24} />
                                        </div>
                                        <div>
                                            <h4 className={cn("font-bold text-sm", !isUnlocked && "text-muted-foreground")}>{achievement.title}</h4>
                                            <p className="text-xs text-muted-foreground mt-1">{achievement.description}</p>
                                            {!isUnlocked && (
                                                <p className="text-[10px] uppercase font-bold text-primary mt-2">
                                                    Locked • {achievement.condition}
                                                </p>
                                            )}
                                        </div>
                                        {isUnlocked && (
                                            <div className="absolute top-2 right-2 text-primary opacity-20">
                                                <Star size={40} className="fill-current" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
            <ImageSelector
                isOpen={showAvatarSelector}
                onClose={() => setShowAvatarSelector(false)}
                onSelect={handleAvatarUpdate}
                currentImage={user.avatar}
                variant="avatar"
            />
            <ImageSelector
                isOpen={showCoverSelector}
                onClose={() => setShowCoverSelector(false)}
                onSelect={handleCoverUpdate}
                currentImage={user.coverImage || ""}
                variant="cover"
            />
            <EditProfileModal
                isOpen={showEditProfile}
                onClose={() => setShowEditProfile(false)}
                user={user}
            />
        </div>
    );
}
