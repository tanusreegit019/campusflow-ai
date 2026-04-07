import { useState, useEffect } from 'react';
import { Plus, Calendar as CalendarIcon, Clock, MoreHorizontal, Upload } from 'lucide-react';
import { type ClassSession } from '../store/useStore';
import { ClassModal } from '../components/timetable/ClassModal';
import { ClassCard } from '../components/timetable/ClassCard';
import { TimeTableUploader } from '../components/timetable/TimeTableUploader';
import { cn } from '../lib/utils';
import { useToast } from '../store/useToastStore';
import axios from 'axios';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = Array.from({ length: 11 }, (_, i) => i + 8); // 8 AM to 6 PM

const TimeTable = () => {
    const { addToast } = useToast();
    const [timetable, setTimetable] = useState<ClassSession[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isUploaderOpen, setIsUploaderOpen] = useState(false);
    const [editingClass, setEditingClass] = useState<ClassSession | undefined>(undefined);
    const [currentTime, setCurrentTime] = useState(new Date());

    const fetchSessions = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/timetable', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const formattedSessions = response.data.data.map((c: any) => ({
                id: c._id,
                subject: c.subject,
                faculty: c.faculty || '',
                room: c.room || '',
                day: c.day,
                startTime: c.startTime,
                endTime: c.endTime,
                color: c.color,
                reminder: c.reminder
            }));
            setTimetable(formattedSessions);
        } catch (error) {
            console.error('Failed to load timetable:', error);
            addToast('Failed to load timetable sessions', 'error');
        }
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    // Update time every minute & Check notifications
    useEffect(() => {
        const checkReminders = () => {
            const now = new Date();
            const currentDay = DAYS[now.getDay() - 1]; // 0 is Sunday
            const currentH = now.getHours();
            const currentM = now.getMinutes();

            timetable.forEach(cls => {
                if (cls.reminder && cls.day === currentDay) {
                    const [startH, startM] = cls.startTime.split(':').map(Number);
                    // Notify 10 minutes before
                    const classTime = startH * 60 + startM;
                    const nowTime = currentH * 60 + currentM;
                    const diff = classTime - nowTime;

                    if (diff === 10) {
                        if (Notification.permission === 'granted') {
                            new Notification(`Upcoming Class: ${cls.subject}`, {
                                body: `${cls.subject} starts in 10 minutes in ${cls.room}.`,
                                icon: '/icon.png' // Optional icon
                            });
                        } else {
                            addToast(`Upcoming: ${cls.subject} in 10 mins`, 'info');
                        }
                    }
                }
            });
        };

        const timer = setInterval(() => {
            setCurrentTime(new Date());
            checkReminders();
        }, 60000);

        // Request notification permission on mount
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }

        return () => clearInterval(timer);
    }, [timetable, addToast]);

    const handleAddClass = () => {
        setEditingClass(undefined);
        setIsModalOpen(true);
    };

    const handleEditClass = (session: ClassSession) => {
        setEditingClass(session);
        setIsModalOpen(true);
    };

    const handleSaveClass = async (classData: Omit<ClassSession, 'id' | 'reminder'>) => {
        try {
            const token = localStorage.getItem('token');
            if (editingClass) {
                // Update existing
                await axios.put(`http://localhost:5000/api/timetable/${editingClass.id}`, classData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                addToast('Class updated successfully', 'success');
            } else {
                // Create new
                await axios.post('http://localhost:5000/api/timetable', classData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                addToast('Class created successfully', 'success');
            }
            fetchSessions();
        } catch (error) {
            console.error('Failed to save class:', error);
            addToast('Failed to save class session', 'error');
        }
    };

    const handleClassesParsed = async (parsedClasses: Omit<ClassSession, 'id' | 'reminder'>[]) => {
        try {
            const token = localStorage.getItem('token');
            // Upload all imported classes
            await Promise.all(parsedClasses.map(cls =>
                axios.post('http://localhost:5000/api/timetable', cls, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ));

            fetchSessions();
            setIsUploaderOpen(false);
            addToast(`Successfully imported ${parsedClasses.length} classes!`, 'success');
        } catch (error) {
            console.error('Failed to import classes:', error);
            addToast('Failed to import class schedule', 'error');
        }
    };

    const handleDeleteClass = async (id: string) => {
        if (confirm('Are you sure you want to delete this class?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/timetable/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                addToast('Class deleted successfully', 'success');
                fetchSessions();
            } catch (error) {
                console.error('Failed to delete class:', error);
                addToast('Failed to delete class session', 'error');
            }
        }
    };

    const handleToggleReminder = async (id: string, currentStatus: boolean) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/timetable/${id}`, { reminder: !currentStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchSessions();
            addToast(currentStatus ? 'Reminder disabled' : 'Reminder enabled', 'success');
        } catch (error) {
            console.error('Failed to toggle reminder:', error);
            addToast('Failed to toggle reminder', 'error');
        }
    };



    // Logic to determine current and upcoming classes
    const currentDayName = DAYS[currentTime.getDay() - 1] || ''; // 0 is Sunday
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const currentTimeValue = currentHour * 60 + currentMinute;

    const sortedClasses = [...timetable].sort((a, b) => {
        // Sort by day index then by time
        const dayA = DAYS.indexOf(a.day);
        const dayB = DAYS.indexOf(b.day);
        if (dayA !== dayB) return dayA - dayB;
        return a.startTime.localeCompare(b.startTime);
    });

    const upcomingClass = sortedClasses.find(c => {
        const dayIndex = DAYS.indexOf(c.day);
        const currentDayIndex = DAYS.indexOf(currentDayName);

        if (dayIndex < currentDayIndex) return false;

        const [startH, startM] = c.startTime.split(':').map(Number);
        const startTimeValue = startH * 60 + startM;

        if (dayIndex === currentDayIndex) {
            return startTimeValue > currentTimeValue;
        }
        return true;
    });

    const currentClass = timetable.find(c => {
        if (c.day !== currentDayName) return false;
        const [startH, startM] = c.startTime.split(':').map(Number);
        const [endH, endM] = c.endTime.split(':').map(Number);
        const startVal = startH * 60 + startM;
        const endVal = endH * 60 + endM;
        return currentTimeValue >= startVal && currentTimeValue < endVal;
    });

    // Helper to calculate position styles
    const getPositionStyles = (startTime: string, endTime: string) => {
        const [startH, startM] = startTime.split(':').map(Number);
        const [endH, endM] = endTime.split(':').map(Number);

        const startMinutes = (startH * 60) + startM;
        const endMinutes = (endH * 60) + endM;
        const durationMinutes = endMinutes - startMinutes;

        // Base start is 8:00 AM (8 * 60 = 480 minutes)
        const dayStartMinutes = 8 * 60;

        // Calculate percentages
        // Total day view is 12 hours (8 AM to 8 PM) = 720 minutes
        // Or maybe just use pixels per minute? Let's use pixels.
        const pixelsPerMinute = 2;

        const top = (startMinutes - dayStartMinutes) * pixelsPerMinute;
        const height = durationMinutes * pixelsPerMinute;

        return { top: `${top}px`, height: `${height}px` };
    };

    return (
        <div className="space-y-6 pb-10 dark:text-gray-200 h-[calc(100vh-100px)] flex flex-col">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Weekly Timetable</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your interaction schedule</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsUploaderOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-card border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-muted transition-all font-medium"
                    >
                        <Upload size={18} />
                        <span className="hidden sm:inline">Import Schedule</span>
                    </button>
                    <button
                        onClick={handleAddClass}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/25"
                    >
                        <Plus size={20} />
                        <span>Add Class</span>
                    </button>
                </div>
            </div>

            {/* Upcoming / Current Class Banner */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
                {/* Current Class */}
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 dark:from-indigo-600 dark:to-purple-700 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <CalendarIcon size={100} />
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-indigo-100 font-medium mb-1">Happening Now</h2>
                        {currentClass ? (
                            <div>
                                <h3 className="text-2xl font-bold mb-1">{currentClass.subject}</h3>
                                <div className="flex flex-wrap gap-4 text-sm text-indigo-100 mt-2">
                                    <span className="flex items-center gap-1"><Clock size={16} /> {currentClass.startTime} - {currentClass.endTime}</span>
                                    <span className="flex items-center gap-1"><MoreHorizontal size={16} /> {currentClass.room}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col justify-center">
                                <p className="text-xl font-semibold opacity-90">No class right now</p>
                                <p className="text-indigo-200 text-sm">Enjoy your free time!</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Upcoming Class */}
                <div className="bg-white dark:bg-card border dark:border-gray-700 rounded-2xl p-6 shadow-sm relative overflow-hidden transition-colors duration-300">
                    <h2 className="text-gray-500 dark:text-gray-400 font-medium mb-3 text-sm uppercase tracking-wide">Up Next</h2>
                    {upcomingClass ? (
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{upcomingClass.subject}</h3>
                                <span className={cn("px-2 py-1 rounded-md text-xs font-medium", upcomingClass.color)}>
                                    {upcomingClass.day}
                                </span>
                            </div>
                            <div className="space-y-2 text-gray-600 dark:text-gray-300">
                                <div className="flex items-center gap-2 text-sm">
                                    <Clock size={16} className="text-gray-400" />
                                    <span>{upcomingClass.startTime} - {upcomingClass.endTime}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    <MoreHorizontal size={16} className="text-gray-400" />
                                    <span>{upcomingClass.room} • {upcomingClass.faculty}</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500">
                            <CalendarIcon size={32} className="mb-2 opacity-50" />
                            <p>No upcoming classes scheduled</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Timetable Vertical Grid */}
            <div className="flex-1 bg-white dark:bg-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col min-h-0 relative">

                {/* Header (Days) */}
                <div className="grid grid-cols-[60px_1fr] border-b dark:border-gray-700 shrink-0 bg-gray-50 dark:bg-card z-20 min-w-[800px]">
                    <div className="p-4 border-r dark:border-gray-700"></div>
                    <div className="grid grid-cols-7">
                        {DAYS.map(day => (
                            <div key={day} className="p-3 text-center font-semibold text-gray-700 dark:text-gray-200 border-r dark:border-gray-700 last:border-r-0 text-sm sm:text-base">
                                <span className="hidden md:inline">{day}</span>
                                <span className="md:hidden">{day.slice(0, 3)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Scrollable Content (Time Slots) */}
                <div className="overflow-auto flex-1 relative custom-scrollbar">
                    <div className="grid grid-cols-[60px_1fr] min-h-[1440px] min-w-[800px]"> {/* 12 hours * 60 mins * 2px = 1440px height */}

                        {/* Time Labels Column */}
                        <div className="border-r dark:border-gray-700 bg-gray-50/50 dark:bg-muted/10">
                            {HOURS.map(hour => (
                                <div key={hour} className="relative h-[120px] border-b dark:border-gray-700/50 text-xs text-gray-400 dark:text-gray-500 font-medium p-1 text-center">
                                    <span className="-top-3 relative bg-white dark:bg-card px-1">{hour > 12 ? hour - 12 : hour} {hour >= 12 ? 'PM' : 'AM'}</span>
                                </div>
                            ))}
                        </div>

                        {/* Schedule Grid */}
                        <div className="relative grid grid-cols-7 bg-white dark:bg-card/50">

                            {/* Horizontal Grid Lines */}
                            <div className="absolute inset-0 z-0 pointer-events-none col-span-7">
                                {HOURS.map(hour => (
                                    <div key={hour} className="h-[120px] border-b dark:border-gray-700/50"></div>
                                ))}
                            </div>

                            {/* Current Time Indicator */}
                            <div
                                className="absolute left-0 right-0 border-t-2 border-red-500 z-10 pointer-events-none flex items-center"
                                style={{ top: `${((currentTime.getHours() * 60 + currentTime.getMinutes()) - (8 * 60)) * 2}px` }}
                            >
                                <div className="w-2 h-2 rounded-full bg-red-500 -ml-1"></div>
                            </div>

                            {/* Class Cards */}
                            {DAYS.map((day) => (
                                <div key={day} className="relative border-r dark:border-gray-700/50 last:border-r-0 h-full">
                                    {/* Click to add slot placeholder - functional enhancement for later */}
                                    <div className="absolute inset-0 z-0" onClick={handleAddClass}></div>

                                    {timetable.filter(c => c.day === day).map(session => {
                                        const style = getPositionStyles(session.startTime, session.endTime);
                                        return (
                                            <div
                                                key={session.id}
                                                className="absolute left-1 right-1 z-10"
                                                style={style}
                                            >
                                                <ClassCard
                                                    session={session}
                                                    onEdit={handleEditClass}
                                                    onDelete={handleDeleteClass}
                                                    isOngoing={currentClass?.id === session.id}
                                                    onToggleReminder={handleToggleReminder}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <ClassModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveClass}
                initialData={editingClass}
                existingClasses={timetable}
            />

            <TimeTableUploader
                isOpen={isUploaderOpen}
                onClose={() => setIsUploaderOpen(false)}
                onClassesParsed={handleClassesParsed}
            />
        </div>
    );
};

export default TimeTable;
