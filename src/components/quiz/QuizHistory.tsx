import { motion } from 'framer-motion';
import { Calendar, Code2, BookOpen, Clock, ArrowRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { QuizAttempt } from '../../store/useStore';

interface QuizHistoryProps {
    onReview: (attempt: QuizAttempt) => void;
    onBack: () => void;
}

export function QuizHistory({ onReview, onBack }: QuizHistoryProps) {
    const { quizHistory } = useStore();

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric'
        });
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-4">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-500">
                        Quiz History
                    </h2>
                    <p className="text-muted-foreground mt-1">Review your past performance and learn from mistakes.</p>
                </div>
                <button
                    onClick={onBack}
                    className="px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors text-sm font-medium"
                >
                    Back to Quiz
                </button>
            </div>

            {quizHistory.length === 0 ? (
                <div className="text-center py-20 bg-card/50 rounded-3xl border border-border/50">
                    <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Clock className="text-muted-foreground" size={32} />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No Quizzes Taken Yet</h3>
                    <p className="text-muted-foreground">Start a quiz to see your history here.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {quizHistory.map((attempt, index) => (
                        <motion.div
                            key={attempt.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-card/60 backdrop-blur-sm border border-border/50 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all group"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className={`p-3 rounded-xl ${attempt.type === 'coding'
                                        ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                        : 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
                                        }`}>
                                        {attempt.type === 'coding' ? <Code2 size={24} /> : <BookOpen size={24} />}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-foreground">{attempt.topic}</h3>
                                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                            <span className="flex items-center gap-1">
                                                <Calendar size={14} /> {formatDate(attempt.date)}
                                            </span>
                                            <span className="w-1 h-1 rounded-full bg-border" />
                                            <span className="uppercase text-xs font-bold tracking-wider">{attempt.type}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <div className="text-2xl font-bold flex items-center gap-2 justify-end">
                                            {attempt.type === 'mcq' ? (
                                                <>
                                                    <span className={attempt.score / attempt.total >= 0.7 ? "text-green-600" : "text-amber-600"}>
                                                        {Math.round((attempt.score / attempt.total) * 100)}%
                                                    </span>
                                                </>
                                            ) : (
                                                <span className={attempt.codingPassed ? "text-green-600" : "text-red-600"}>
                                                    {attempt.codingPassed ? "Passed" : "Failed"}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Score</p>
                                    </div>

                                    <button
                                        onClick={() => onReview(attempt)}
                                        className="px-4 py-2 rounded-xl bg-primary/10 text-primary font-semibold hover:bg-primary/20 transition-colors flex items-center gap-2"
                                    >
                                        Review <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
