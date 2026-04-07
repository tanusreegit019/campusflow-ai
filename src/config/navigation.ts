import {
    LayoutDashboard,
    MessageSquare,
    BookOpen,
    BrainCircuit,
    Settings,
    User,
    CalendarDays,
    FolderKanban,
    GraduationCap,
    MessageSquarePlus
} from 'lucide-react';

export interface NavItem {
    label: string;
    path: string;
    icon: any; // Lucide icon component
}

export const NAV_ITEMS: NavItem[] = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: MessageSquare, label: 'AI Chat', path: '/chat' },
    { icon: BookOpen, label: 'Notes', path: '/notes' },
    { icon: BrainCircuit, label: 'Quiz', path: '/quiz' },
    { icon: CalendarDays, label: 'Time Table', path: '/timetable' },
    { icon: FolderKanban, label: 'Projects', path: '/projects' },
    { icon: GraduationCap, label: 'Courses', path: '/courses' },
    { icon: MessageSquarePlus, label: 'Feedback', path: '/feedback' },
    { icon: Settings, label: 'Settings', path: '/settings' },
    { icon: User, label: 'Profile', path: '/profile' },
];
