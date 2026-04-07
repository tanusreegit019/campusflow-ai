import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Code, Database, Palette, TrendingUp, Loader2, Sparkles, ChevronRight, ExternalLink, History, Check, Trash2, CheckCircle2 } from 'lucide-react';
import { useStore, type Course } from '../store/useStore';
import axios from 'axios';

const departments = [
    { id: 'cs', name: 'Computer Science', icon: Code, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'ds', name: 'Data Science', icon: Database, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'arts', name: 'Arts & Design', icon: Palette, color: 'text-pink-600', bg: 'bg-pink-50' },
    { id: 'business', name: 'Business', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
];

const Courses = () => {
    const { completedCourses, markCourseCompleted, removeCompletedCourse, user } = useStore();
    const [selectedDept, setSelectedDept] = useState<string | null>(null);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user.department && !selectedDept) {
            // Find dept ID based on name or just use the name for search
            const dept = departments.find(d => d.name === user.department);
            if (dept) {
                handleDeptSelect(dept.id, dept.name);
            } else {
                // Fallback if department name doesn't match exactly, or just search by name
                // creating a temporary view
                setSelectedDept('custom');
                handleDeptSelect('custom', user.department);
            }
        }
    }, [user.department]);

    const handleDeptSelect = async (deptId: string, deptName: string) => {
        setSelectedDept(deptId);
        setLoading(true);
        setError('');
        setCourses([]); // Clear previous suggestions

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:5000/api/courses/recommend',
                { department: deptName },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data && response.data.success && Array.isArray(response.data.data)) {
                setCourses(response.data.data);
            } else {
                throw new Error("Invalid response format received from AI backend");
            }
        } catch (err: any) {
            console.error("Failed to fetch courses:", err);
            setError(err.response?.data?.message || err.message || "Failed to generate course list. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const isCompleted = (code: string) => completedCourses.some(c => c.code === code);

    return (
        <div className="min-h-screen relative overflow-hidden p-6 bg-background transition-colors duration-300">
            {/* Animated Background */}
            <div className="absolute inset-0 pointer-events-none -z-10">
                <motion.div
                    animate={{ x: [0, 100, 0], y: [0, 50, 0] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-20 left-10 w-72 h-72 bg-purple-200/20 dark:bg-purple-900/10 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{ x: [0, -50, 0], y: [0, 100, 0] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-40 right-20 w-96 h-96 bg-blue-200/20 dark:bg-blue-900/10 rounded-full blur-3xl"
                />
            </div>

            <div className="max-w-7xl mx-auto space-y-12">
                {/* Header */}
                <div className="text-center space-y-4 pt-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm font-medium border border-indigo-100 dark:border-indigo-800"
                    >
                        <Sparkles size={16} />
                        AI-Powered Recommendations
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight"
                    >
                        Discover Your Next <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">Learning Path</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto"
                    >
                        Select your department to get personalized course suggestions tailored to your academic goals.
                    </motion.p>
                </div>

                {/* Department Selection */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {departments.map((dept, idx) => (
                        <motion.button
                            key={dept.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 + idx * 0.1 }}
                            onClick={() => handleDeptSelect(dept.id, dept.name)}
                            className={`p-6 rounded-2xl border transition-all duration-300 text-left group overflow-hidden relative ${selectedDept === dept.id
                                ? 'border-primary bg-primary/5 dark:bg-primary/10 ring-2 ring-primary/20 shadow-lg'
                                : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-card hover:border-gray-200 dark:hover:border-gray-700 hover:shadow-md'
                                }`}
                        >
                            <div className={`${dept.bg} dark:bg-opacity-10 ${dept.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
                                <dept.icon size={24} />
                            </div>
                            <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                                {dept.name}
                            </h3>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-4 group-hover:translate-x-0">
                                <ChevronRight className="text-gray-400" size={20} />
                            </div>
                        </motion.button>
                    ))}
                </div>

                {/* Results Section */}
                <div className="min-h-[400px]">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
                            <p className="text-gray-500 dark:text-gray-400 font-medium">Curating the best courses for you...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center py-20 text-red-500 dark:text-red-400">
                            {error}
                        </div>
                    ) : courses.length > 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                        >
                            {courses.map((course, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-white/80 dark:bg-card/80 backdrop-blur-sm border border-gray-100 dark:border-border p-6 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="px-3 py-1 bg-gray-50 dark:bg-muted rounded-lg text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                                            {course.code}
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${course.difficulty === 'Beginner' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                                            course.difficulty === 'Intermediate' ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                                                'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                            }`}>
                                            {course.difficulty}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 gap-2 flex items-center">
                                        {course.title}
                                        {isCompleted(course.code) && (
                                            <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />
                                        )}
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3 leading-relaxed flex-grow">
                                        {course.description}
                                    </p>
                                    <div className="pt-4 border-t border-gray-100 dark:border-gray-700 mt-4 space-y-3">
                                        <p className="text-xs text-gray-400">
                                            <span className="font-semibold text-gray-500 dark:text-gray-400">Prereq:</span> {course.prerequisites}
                                        </p>
                                        <div className="flex gap-2">
                                            {course.link && (
                                                <a
                                                    href={course.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-gray-50 dark:bg-muted text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                                                >
                                                    <ExternalLink size={16} />
                                                    View Course
                                                </a>
                                            )}
                                            <button
                                                onClick={() => isCompleted(course.code) ? removeCompletedCourse(course.code) : markCourseCompleted(course)}
                                                className={`flex items-center justify-center p-2 rounded-lg transition-colors ${isCompleted(course.code)
                                                    ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50'
                                                    : 'bg-primary/10 text-primary hover:bg-primary/20'
                                                    }`}
                                                title={isCompleted(course.code) ? "Mark as Incomplete" : "Mark as Completed"}
                                            >
                                                <Check size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        <div className="text-center py-20 opacity-50">
                            <BookOpen size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                            <p className="text-gray-500 dark:text-gray-400">Select a department above to see course recommendations.</p>
                        </div>
                    )}
                </div>

                {/* History Section */}
                {completedCourses.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="pb-12 border-t border-gray-100 dark:border-gray-800 pt-12"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <History className="text-primary" />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Learning History</h2>
                            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm font-medium text-gray-600 dark:text-gray-400">
                                {completedCourses.length} completed
                            </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {completedCourses.map((course) => (
                                <div key={course.code} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-card/50 rounded-xl border border-gray-100 dark:border-border group transition-colors hover:border-gray-200 dark:hover:border-gray-600">
                                    <div className="w-10 h-10 bg-white dark:bg-card rounded-lg flex items-center justify-center text-green-500 shadow-sm shrink-0 border border-gray-100 dark:border-gray-700">
                                        <CheckCircle2 size={20} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-semibold text-gray-900 dark:text-white truncate">{course.title}</h4>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            Completed on {new Date(course.completedAt).toLocaleDateString()}
                                        </p>
                                        <div className="flex gap-3 mt-3">
                                            {course.link && (
                                                <a href={course.link} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-primary hover:underline">
                                                    Visit Link
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeCompletedCourse(course.code)}
                                        className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                        title="Remove from history"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Courses;
