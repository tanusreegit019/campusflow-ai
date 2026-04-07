import React from 'react';
import { Clock, MapPin, User, Bell, BellOff, Trash2, Edit2 } from 'lucide-react';
import { type ClassSession } from '../../store/useStore';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';

interface ClassCardProps {
    session: ClassSession;
    onEdit: (session: ClassSession) => void;
    onDelete: (id: string) => void;
    isOngoing?: boolean;
    onToggleReminder?: (id: string, currentStatus: boolean) => void;
}

export const ClassCard: React.FC<ClassCardProps> = ({ session, onEdit, onDelete, isOngoing, onToggleReminder }) => {

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={cn(
                "p-2 rounded-lg border relative group transition-all dark:border-opacity-50 h-full overflow-hidden flex flex-col",
                session.color,
                // Adjust bg colors for dark mode if needed, or rely on opacity
                "dark:bg-opacity-20",
                isOngoing ? "ring-2 ring-primary ring-offset-2 dark:ring-offset-gray-900 shadow-lg scale-[1.02] z-20" : "hover:shadow-md hover:z-10"
            )}
        >
            <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-sm leading-tight line-clamp-2 dark:text-gray-100">{session.subject}</h3>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => onEdit(session)}
                        className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-full dark:text-gray-200"
                    >
                        <Edit2 size={12} />
                    </button>
                    <button
                        onClick={() => onDelete(session.id)}
                        className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-full text-red-600 dark:text-red-400"
                    >
                        <Trash2 size={12} />
                    </button>
                </div>
            </div>

            <div className="space-y-0.5 text-[10px] sm:text-xs opacity-90 dark:text-gray-300 flex-1 min-h-0 overflow-hidden">
                <div className="flex items-center gap-1.5">
                    <User size={10} className="shrink-0" />
                    <span className="truncate">{session.faculty}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <MapPin size={10} className="shrink-0" />
                    <span className="truncate">{session.room}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <Clock size={10} className="shrink-0" />
                    <span>{session.startTime} - {session.endTime}</span>
                </div>
            </div>

            <button
                onClick={() => onToggleReminder && onToggleReminder(session.id, session.reminder)}
                className={cn(
                    "absolute bottom-2 right-2 p-1.5 rounded-full transition-colors",
                    session.reminder
                        ? "bg-primary text-white shadow-sm"
                        : "bg-black/5 dark:bg-white/10 text-gray-500 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20"
                )}
                title={session.reminder ? "Reminder On" : "Reminder Off"}
            >
                {session.reminder ? <Bell size={12} /> : <BellOff size={12} />}
            </button>
        </motion.div>
    );
};
