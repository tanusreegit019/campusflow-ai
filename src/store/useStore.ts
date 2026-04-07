import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { allAchievements } from '../data/achievements';
import { useToast as useToastStore } from './useToastStore';

export interface Note {
    id: string;
    title: string;
    content: string;
    folderId: string;
    updated: string;
    tags: string[];
    attachments?: {
        name: string;
        type: string;
        size: number;
        data: string; // Base64 data
    }[];
}

export interface Folder {
    id: string;
    name: string;
    type: 'subject' | 'papers' | 'other';
}

export interface UserProfile {
    name: string;
    role: string;
    university: string;
    email: string;
    location: string;
    semester: string;
    avatar: string;
    coverImage?: string;
    bio?: string;
    interests: string[];
    stats: { label: string; value: number; color: string }[];
    // New achievement system
    unlockedAchievementIds: string[];
    xp: number;
    department: string; // 'Computer Science', 'Business', etc.
    registerNumber?: string; // e.g., 23BCA0001
    mobile?: string;
    password?: string; // For mock auth only
    departmentCode?: string; // e.g., BCA
    isAuthenticated: boolean;
    isAdmin?: boolean;
    accountStatus?: 'active' | 'blocked';
    joinedAt?: string;
    designation?: string; // For Admin
    employeeId?: string; // For Admin
}

const initialUserProfile: UserProfile = {
    name: "",
    role: "",
    university: "",
    email: "",
    location: "",
    semester: "",
    avatar: "",
    department: "",
    isAuthenticated: false,
    coverImage: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=1000",
    interests: [],
    stats: [
        { label: "Data Structures", value: 0, color: "bg-blue-500" },
        { label: "Web Development", value: 0, color: "bg-indigo-500" },
        { label: "Machine Learning", value: 0, color: "bg-emerald-500" }
    ],
    unlockedAchievementIds: [],
    xp: 0
};

const defaultAdminUser: UserProfile = {
    name: 'Administrator',
    role: 'Admin',
    university: 'CampusFlow',
    email: 'admin@campus.edu',
    registerNumber: 'admin', // Acts as Username
    password: 'admin123',
    location: 'Admin Block',
    semester: 'N/A',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
    interests: [],
    stats: [],
    unlockedAchievementIds: [],
    xp: 0,
    department: 'Administration',
    isAuthenticated: false,
    isAdmin: true,
    accountStatus: 'active',
    joinedAt: new Date().toISOString()
};

const initialFolders: Folder[] = [
    { id: 'cs-algo', name: 'Algorithms', type: 'subject' },
    { id: 'cs-web', name: 'Web Engineering', type: 'subject' },
    { id: 'mba-strat', name: 'Business Strategy', type: 'subject' },
    { id: 'research', name: 'Research Papers', type: 'papers' },
];

interface UserSettings {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    marketingEmails: boolean;
    securityEmails: boolean;
    highContrast: boolean;
    reducedMotion: boolean;
    groqApiKey?: string;
}


export interface Activity {
    id: string;
    type: 'quiz' | 'note' | 'plan';
    title: string;
    timestamp: number; // Storing as number for easier sorting/formatting
    score?: string;
}

export interface Project {
    id: string;
    title: string;
    subject: string;
    description: string;
    deadline: string; // ISO date string
    status: 'Not Started' | 'In Progress' | 'Completed';
    progress: number; // 0-100
    teamMembers: string[]; // List of names
    attachments?: string[]; // Placeholder for file paths
}

export interface Course {
    title: string;
    code: string;
    description: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    prerequisites: string;
    link?: string;
}

export interface CompletedCourse extends Course {
    completedAt: string; // ISO Data
}

export interface FeedbackItem {
    id: string;
    user: string;
    avatar?: string;
    rating: number;
    category: string;
    comment: string;
    date: string;
    isAnonymous: boolean;
}

export interface ClassSession {
    id: string;
    subject: string;
    faculty: string;
    room: string;
    day: string; // 'Monday', 'Tuesday', etc.
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    color: string; // Tailwind color class (e.g., 'bg-blue-100 border-blue-200 text-blue-700')
    reminder: boolean;
}

interface AppState {
    // Sync State
    lastSyncedAt: number | null;
    setLastSyncedAt: (timestamp: number) => void;

    // User Profile State
    user: UserProfile;
    updateUser: (updates: Partial<UserProfile>) => void;
    login: (user: Partial<UserProfile>) => void;
    logout: () => void;
    addXp: (amount: number) => void;

    // Notes State
    notes: Note[];
    addNote: (note: Note) => void;
    updateNote: (id: string, updates: Partial<Note>) => void;
    deleteNote: (id: string) => void;

    // Folder State
    folders: Folder[];
    addFolder: (folder: Folder) => void;
    updateFolder: (id: string, updates: Partial<Folder>) => void;
    deleteFolder: (id: string) => void;

    // Activities Log
    activities: Activity[];
    addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;

    // Settings State
    settings: UserSettings;
    updateSettings: (updates: Partial<UserSettings>) => void;

    // Achievement Logic
    unlockAchievement: (id: string) => void;

    // Reset Data
    resetData: () => void;

    // Quick Links
    quickLinks: string[]; // List of paths
    toggleQuickLink: (path: string) => void;

    // Time Table State
    timetable: ClassSession[];
    addClass: (classSession: ClassSession) => void;
    updateClass: (id: string, updates: Partial<ClassSession>) => void;
    deleteClass: (id: string) => void;
    toggleClassReminder: (id: string) => void;
    importClasses: (classes: ClassSession[]) => void;

    // Projects State
    projects: Project[];
    addProject: (project: Project) => void;
    updateProject: (id: string, updates: Partial<Project>) => void;
    deleteProject: (id: string) => void;

    // Course History State
    completedCourses: CompletedCourse[];
    markCourseCompleted: (course: Course) => void;
    removeCompletedCourse: (code: string) => void;

    // Feedback State
    feedbacks: FeedbackItem[];
    addFeedback: (feedback: FeedbackItem) => void;

    // Quiz History State
    quizHistory: QuizAttempt[];
    addQuizAttempt: (attempt: QuizAttempt) => void;

    // Authentication & Registration (Mock Database)
    registeredUsers: UserProfile[];
    departmentCounts: Record<string, number>; // Tracks count per department code (e.g., { 'BCA': 5, 'BTE': 10 })
    registerUser: (userData: Omit<UserProfile, 'isAuthenticated'>) => void;
    checkCredentials: (identifier: string, password: string) => UserProfile | null;
    toggleUserBlockStatus: (email: string) => void;
}

export interface QuizAttempt {
    id: string;
    date: string;
    type: 'mcq' | 'coding';
    topic: string;
    score: number;
    total: number;
    // For MCQ
    questions?: any[]; // Storing as any to avoid circular deps, but strictly it's Question[]
    userAnswers?: Record<number, number>;
    // For Coding
    codingChallenge?: any; // CodingQuestion
    userCode?: string;
    codingPassed?: boolean;
}

export const useStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Sync State
            lastSyncedAt: null,
            setLastSyncedAt: (timestamp) => set({ lastSyncedAt: timestamp }),

            // Initial User State
            user: initialUserProfile,
            updateUser: (updates) => set((state) => ({ user: { ...state.user, ...updates } })),
            login: (userData) => set((state) => ({
                user: { ...state.user, ...userData, isAuthenticated: true }
            })),
            logout: () => {
                localStorage.removeItem('token');
                set({
                    user: { ...initialUserProfile, isAuthenticated: false }
                });
            },

            addXp: (amount) => {
                set((state) => {
                    const newXp = (state.user.xp || 0) + amount;
                    // Check for level up? (Simple logic: every 1000xp)
                    const oldLevel = Math.floor((state.user.xp || 0) / 1000);
                    const newLevel = Math.floor(newXp / 1000);

                    if (newLevel > oldLevel) {
                        useToastStore.getState().addToast(`🎉 Level Up! You are now Level ${newLevel + 1}!`, "success");
                    }

                    return { user: { ...state.user, xp: newXp } };
                });
            },

            // Activities
            activities: [],
            addActivity: (activity) => set((state) => {
                const newActivity = {
                    ...activity,
                    id: Date.now().toString(),
                    timestamp: Date.now()
                };
                return { activities: [newActivity, ...state.activities].slice(0, 50) };
            }),

            // Initial Notes State
            notes: [],
            folders: initialFolders,
            addNote: (note) => {
                set((state) => {
                    const newNotes = [note, ...state.notes];
                    // Check "Prolific Writer" achievement (5+ notes)
                    if (newNotes.length >= 5) {
                        setTimeout(() => get().unlockAchievement('note-taker'), 0);
                    }
                    return { notes: newNotes };
                });
                // Log activity & Award XP
                const { addActivity, addXp } = get();
                addActivity({ type: 'note', title: `Created "${note.title}"` });
                addXp(20);
            },
            updateNote: (id, updates) => set((state) => ({
                notes: state.notes.map((n) => n.id === id ? { ...n, ...updates } : n)
            })),
            deleteNote: (id) => set((state) => ({
                notes: state.notes.filter((n) => n.id !== id)
            })),

            // Folder Actions
            addFolder: (folder) => set((state) => ({
                folders: [...state.folders, folder]
            })),
            updateFolder: (id, updates) => set((state) => ({
                folders: state.folders.map((f) => f.id === id ? { ...f, ...updates } : f)
            })),
            deleteFolder: (id) => set((state) => {
                // Return if trying to delete a required folder type or something, mostly safe though.
                // Move notes from this folder to 'general' (or first available folder if general doesn't exist, but we assume it might not? Let's just create a general if needed or use 'general' ID)
                // Actually, let's look for a safe fallback.
                const fallbackFolderId = state.folders.find(f => f.id !== id)?.id || 'general';

                return {
                    folders: state.folders.filter((f) => f.id !== id),
                    notes: state.notes.map(n => n.folderId === id ? { ...n, folderId: fallbackFolderId } : n)
                };
            }),

            // Settings
            settings: {
                theme: 'light',
                notifications: true,
                marketingEmails: false,
                securityEmails: true,
                highContrast: false,
                reducedMotion: false
            },
            updateSettings: (updates) => set((state) => ({
                settings: { ...state.settings, ...updates }
            })),

            // Achievement Action
            unlockAchievement: (id) => {
                const { user } = get();
                const currentIds = user.unlockedAchievementIds || [];

                if (!currentIds.includes(id)) {
                    set((state) => ({
                        user: {
                            ...state.user,
                            unlockedAchievementIds: [...(state.user.unlockedAchievementIds || []), id]
                        }
                    }));

                    const achievement = allAchievements.find(a => a.id === id);
                    if (achievement) {
                        useToastStore.getState().addToast(`🏆 Achievement Unlocked: ${achievement.title}!`, 'success');
                    }
                }
            },

            // Reset Data
            resetData: () => set({
                user: {
                    ...initialUserProfile,
                    unlockedAchievementIds: [],
                    xp: 0
                },
                notes: [],
                activities: [],
                quickLinks: ['/', '/chat', '/notes', '/quiz'],
                settings: {
                    theme: 'light',
                    notifications: true,
                    marketingEmails: false,
                    securityEmails: true,
                    highContrast: false,
                    reducedMotion: false
                },
                timetable: []
            }),

            // Quick Links
            quickLinks: ['/', '/chat', '/notes', '/quiz'],
            toggleQuickLink: (path) => set((state) => {
                const exists = state.quickLinks.includes(path);
                const newLinks = exists
                    ? state.quickLinks.filter(p => p !== path)
                    : [...state.quickLinks, path];
                return { quickLinks: newLinks };
            }),

            // Time Table Logic
            timetable: [],
            projects: [],
            addClass: (classSession) => set((state) => ({
                timetable: [...state.timetable, classSession]
            })),
            updateClass: (id, updates) => set((state) => ({
                timetable: state.timetable.map((c) => c.id === id ? { ...c, ...updates } : c)
            })),
            deleteClass: (id) => set((state) => ({
                timetable: state.timetable.filter((c) => c.id !== id)
            })),
            toggleClassReminder: (id) => set((state) => ({
                timetable: state.timetable.map((c) => c.id === id ? { ...c, reminder: !c.reminder } : c)
            })),
            importClasses: (classes) => set((state) => ({
                timetable: [...state.timetable, ...classes]
            })),

            // Projects Actions
            addProject: (project) => set((state) => ({
                projects: [project, ...state.projects]
            })),
            updateProject: (id, updates) => set((state) => ({
                projects: state.projects.map((p) => p.id === id ? { ...p, ...updates } : p)
            })),
            deleteProject: (id) => set((state) => ({
                projects: state.projects.filter((p) => p.id !== id)
            })),

            // Course History Actions
            completedCourses: [],
            markCourseCompleted: (course) => set((state) => {
                // Prevent duplicates
                if (state.completedCourses.some(c => c.code === course.code)) return {};

                const newCompleted: CompletedCourse = {
                    ...course,
                    completedAt: new Date().toISOString()
                };

                // Check "Life Long Learner" achievement (3 completed courses)
                if (state.completedCourses.length + 1 >= 3) {
                    setTimeout(() => get().unlockAchievement('learner-3'), 0);
                }

                return { completedCourses: [newCompleted, ...state.completedCourses] };
            }),
            removeCompletedCourse: (code) => set((state) => ({
                completedCourses: state.completedCourses.filter(c => c.code !== code)
            })),

            // Feedback Actions
            feedbacks: [],
            addFeedback: (feedback) => set((state) => ({
                feedbacks: [feedback, ...state.feedbacks]
            })),

            // Quiz History Actions
            quizHistory: [],
            addQuizAttempt: (attempt) => set((state) => ({
                quizHistory: [attempt, ...state.quizHistory]
            })),

            // Today Focus (assuming this is a new top-level state property)
            todayFocus: [],

            // Auth State
            registeredUsers: [defaultAdminUser],

            departmentCounts: {},
            registerUser: (userData) => set((state) => {
                // Generate next serial number for department
                const deptCode = userData.departmentCode || 'GEN';
                const currentCount = state.departmentCounts[deptCode] || 0;
                const nextCount = currentCount + 1;

                // Update counts
                const newCounts = { ...state.departmentCounts, [deptCode]: nextCount };

                // Add user to registered list
                const newUser = {
                    ...userData,
                    accountStatus: 'active',
                    joinedAt: new Date().toISOString()
                };

                // Also automatically login
                return {
                    registeredUsers: [...state.registeredUsers, newUser as UserProfile],
                    departmentCounts: newCounts,
                    user: { ...newUser, isAuthenticated: true } as UserProfile
                };
            }),
            checkCredentials: (identifier, password) => {
                const { registeredUsers } = get();
                const user = registeredUsers.find(u =>
                    (u.email === identifier || u.registerNumber === identifier) && u.password === password
                );

                if (user && user.accountStatus === 'blocked') {
                    return null; // Don't allow login if blocked
                }

                return user || null;
            },
            toggleUserBlockStatus: (email) => set((state) => ({
                registeredUsers: state.registeredUsers.map(u =>
                    u.email === email ? { ...u, accountStatus: u.accountStatus === 'blocked' ? 'active' : 'blocked' } : u
                )
            }))
        }),
        {
            name: 'campus-flow-storage-v2',
            partialize: (state) => ({
                user: state.user,
                notes: state.notes,
                folders: state.folders,
                activities: state.activities,
                completedCourses: state.completedCourses,
                projects: state.projects,
                timetable: state.timetable,
                settings: state.settings,
                quizHistory: state.quizHistory,
                registeredUsers: state.registeredUsers,
                departmentCounts: state.departmentCounts
            })
        }
    )
);
