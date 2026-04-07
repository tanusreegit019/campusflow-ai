import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, CheckCircle, XCircle, BarChart3, RotateCcw, Home, Share2, Target } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';

interface QuizResultsProps {
    result: {
        correctCount: number;
        wrongCount: number;
        totalQuestions: number;
        percentageScore: number;
    } | null;
    onRetry: () => void;
    onReview: () => void;
}

export function QuizResults({ result, onRetry, onReview }: QuizResultsProps) {
    const { unlockAchievement, addActivity, updateUser, user } = useStore();

    if (!result) {
        return (
            <div className="w-full text-center py-20 text-muted-foreground">
                <p>No result data found.</p>
            </div>
        );
    }

    const { correctCount, wrongCount, percentageScore, totalQuestions } = result;

    const xpEarned = correctCount * 10;

    useEffect(() => {
        // Log activity ONCE when component mounts
        addActivity({
            type: 'quiz',
            title: `Completed Practice Quiz`,
            score: `${percentageScore}%`
        });

        // Award XP
        updateUser({ xp: (user.xp || 0) + xpEarned });

        if (percentageScore === 100) {
            unlockAchievement('quiz-master');
            fireConfetti();
        }

        if (percentageScore >= 70) {
            unlockAchievement('fast-learner');
            if (percentageScore < 100) fireConfetti();
        }
    }, []);

    const fireConfetti = () => {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const random = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: random(0.1, 0.3), y: random(0.1, 0.2) } });
            confetti({ ...defaults, particleCount, origin: { x: random(0.7, 0.9), y: random(0.1, 0.2) } });
        }, 250);
    };

    return (
        <div className="w-full max-w-2xl mx-auto text-center space-y-10 py-10">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", duration: 0.8, bounce: 0.5 }}
                className="space-y-6 relative"
            >
                {/* Glow Effect */}
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-3xl opacity-20 ${percentageScore >= 70 ? "bg-yellow-500" : "bg-red-500"
                    }`} />

                <div className={`relative w-40 h-40 rounded-full flex items-center justify-center mx-auto shadow-2xl ring-8 ring-background ${percentageScore >= 70
                    ? "bg-gradient-to-br from-yellow-300 to-amber-500 text-white shadow-amber-500/20"
                    : "bg-gradient-to-br from-red-400 to-rose-600 text-white shadow-red-500/20"
                    }`}>
                    {percentageScore >= 70 ? (
                        <Trophy size={80} className="drop-shadow-md" />
                    ) : (
                        <Target size={80} className="drop-shadow-md" />
                    )}

                    {percentageScore >= 90 && (
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 border-4 border-dashed border-white/30 rounded-full"
                        />
                    )}
                </div>

                <div>
                    <h1 className="text-5xl font-bold tracking-tight mb-2">
                        {percentageScore}%
                    </h1>
                    <h2 className="text-2xl font-semibold text-foreground">
                        {percentageScore >= 70 ? "Quiz Completed!" : "Keep Practicing"}
                    </h2>
                    <p className="text-lg text-muted-foreground mt-3 max-w-sm mx-auto leading-relaxed">
                        {percentageScore >= 90 ? "Outstanding! You've mastered this topic perfectly." :
                            percentageScore >= 70 ? "Great job! You have a solid understanding." :
                                "Don't give up! Review your notes and try again to improve."}
                    </p>
                </div>
            </motion.div>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-3 gap-4"
            >
                <div className="bg-card/50 backdrop-blur-sm border border-border p-5 rounded-2xl shadow-sm hover:translate-y-[-2px] transition-transform">
                    <div className="flex flex-col items-center gap-2">
                        <div className="p-2.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full">
                            <CheckCircle size={24} />
                        </div>
                        <span className="text-3xl font-bold mt-1 text-foreground">{correctCount}</span>
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Correct</span>
                    </div>
                </div>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-5 rounded-2xl shadow-sm hover:translate-y-[-2px] transition-transform">
                    <div className="flex flex-col items-center gap-2">
                        <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full">
                            <BarChart3 size={24} />
                        </div>
                        <span className="text-3xl font-bold mt-1 text-foreground">+{xpEarned}</span>
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">XP Earned</span>
                    </div>
                </div>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-5 rounded-2xl shadow-sm hover:translate-y-[-2px] transition-transform">
                    <div className="flex flex-col items-center gap-2">
                        <div className="p-2.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full">
                            <XCircle size={24} />
                        </div>
                        <span className="text-3xl font-bold mt-1 text-foreground">{wrongCount}</span>
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Incorrect</span>
                    </div>
                </div>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-5 rounded-2xl shadow-sm hover:translate-y-[-2px] transition-transform">
                    <div className="flex flex-col items-center gap-2">
                        <div className="p-2.5 bg-zinc-100 dark:bg-zinc-900/30 text-zinc-600 dark:text-zinc-400 rounded-full">
                            <BarChart3 size={24} />
                        </div>
                        <span className="text-3xl font-bold mt-1 text-foreground">{totalQuestions}</span>
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total</span>
                    </div>
                </div>
            </motion.div>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
                <button
                    onClick={onRetry}
                    className="w-full sm:w-auto bg-primary text-primary-foreground px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98]"
                >
                    <RotateCcw size={20} /> Try Another Quiz
                </button>
                <button
                    onClick={onReview}
                    className="w-full sm:w-auto bg-card border border-border text-foreground px-8 py-4 rounded-xl font-bold hover:bg-muted transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                    <CheckCircle size={20} /> Review Answers
                </button>
                <Link
                    to="/"
                    className="w-full sm:w-auto bg-card border border-border text-foreground px-8 py-4 rounded-xl font-bold hover:bg-muted transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                    <Home size={20} /> Back to Dashboard
                </Link>
                {percentageScore >= 70 && (
                    <button
                        onClick={() => addActivity({ type: 'quiz', title: `Shared Quiz Result`, score: `${percentageScore}%` })} // Simulating share
                        className="w-full sm:w-auto bg-card border border-border text-foreground px-8 py-4 rounded-xl font-bold hover:bg-muted transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                        <Share2 size={20} /> Share
                    </button>
                )}
            </motion.div>
        </div>
    );
}
