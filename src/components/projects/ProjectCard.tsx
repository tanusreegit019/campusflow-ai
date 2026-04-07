import React from 'react';
import { Clock, MoreHorizontal, Users, AlertTriangle, CheckCircle2, Circle, ArrowUpRight, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { type Project } from '../../store/useStore';

interface ProjectCardProps {
    project: Project;
    onEdit: (project: Project) => void;
    onDelete: (id: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onEdit, onDelete }) => {
    const deadlineDate = new Date(project.deadline);
    const now = new Date();
    const isOverdue = now > deadlineDate && project.status !== 'Completed';
    const daysLeft = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    const statusColors = {
        'Not Started': 'bg-gray-100 text-gray-600',
        'In Progress': 'bg-blue-100 text-blue-700',
        'Completed': 'bg-green-100 text-green-700'
    };

    const statusIcons = {
        'Not Started': Circle,
        'In Progress': ArrowUpRight,
        'Completed': CheckCircle2
    };

    const StatusIcon = statusIcons[project.status];

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-lg transition-all relative overflow-hidden"
        >
            {/* Header */}
            <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={cn("px-2 py-0.5 rounded-md text-xs font-medium flex items-center gap-1", statusColors[project.status])}>
                            <StatusIcon size={12} />
                            {project.status}
                        </span>
                        {isOverdue && (
                            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 flex items-center gap-1 animate-pulse">
                                <AlertTriangle size={12} />
                                Overdue
                            </span>
                        )}
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate" title={project.title}>{project.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{project.subject}</p>
                </div>

                <div className="relative">
                    <button
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            // In a real app, this might trigger a dropdown
                            onEdit(project);
                        }}
                    >
                        <MoreHorizontal size={20} />
                    </button>
                    {/* Simplified Edit/Delete for this demo - could specific actions later */}
                </div>
            </div>

            {/* Description (Truncated) */}
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2 min-h-[2.5rem]">
                {project.description || "No description provided."}
            </p>

            {/* Progress Bar */}
            <div className="mb-4">
                <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500 dark:text-gray-400 font-medium">Progress</span>
                    <span className="text-primary font-bold">{project.progress}%</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${project.progress}%` }}
                        className={cn(
                            "h-full rounded-full transition-all duration-500",
                            project.progress === 100 ? "bg-green-500" : "bg-primary"
                        )}
                    />
                </div>
            </div>

            {/* Footer Info */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center -space-x-2">
                    {project.teamMembers.length > 0 ? (
                        project.teamMembers.map((member, i) => (
                            <div
                                key={i}
                                className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center text-[10px] font-bold text-gray-600 dark:text-gray-300 first:bg-indigo-100 dark:first:bg-indigo-900/50 first:text-indigo-600 dark:first:text-indigo-400"
                                title={member}
                            >
                                {member.charAt(0)}
                            </div>
                        ))
                    ) : (
                        <div className="flex items-center gap-1 text-xs text-gray-400/80">
                            <Users size={14} />
                            <span>Solo</span>
                        </div>
                    )}
                </div>

                <div className={cn(
                    "flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md",
                    daysLeft <= 3 && daysLeft > 0 ? "bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400" : "text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50"
                )}>
                    <Clock size={14} />
                    {isOverdue
                        ? "Late"
                        : project.status === 'Completed'
                            ? "Done"
                            : daysLeft === 0
                                ? "Due Today"
                                : `${daysLeft} days left`
                    }
                </div>
            </div>

            {/* Hover Actions Overlay */}
            <div className="absolute inset-0 bg-white/90 dark:bg-gray-800/95 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3 pointer-events-none group-hover:pointer-events-auto backdrop-blur-[2px]">
                <div className="flex gap-2">
                    <button
                        onClick={() => onEdit(project)}
                        className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 text-sm font-medium transition-colors"
                    >
                        Edit Details
                    </button>
                    <button
                        onClick={() => onDelete(project.id)}
                        className="px-4 py-2 bg-white dark:bg-gray-700 border border-red-100 dark:border-red-900/30 shadow-sm text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium transition-colors"
                    >
                        Delete
                    </button>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-sm font-medium flex items-center gap-2 transition-colors">
                        <Upload size={16} />
                        Upload Files
                    </button>
                </div>
            </div>
        </motion.div>
    );
};
