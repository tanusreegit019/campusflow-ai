import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, XCircle, AlertCircle, Code2 } from 'lucide-react';
import type { QuizAttempt } from '../../store/useStore';
import { cn } from '../../lib/utils';

interface QuizReviewProps {
    attempt: QuizAttempt;
    onBack: () => void;
}

export function QuizReview({ attempt, onBack }: QuizReviewProps) {
    return (
        <div className="w-full max-w-4xl mx-auto p-4 pb-20">
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={onBack}
                    className="p-2 rounded-xl hover:bg-muted transition-colors"
                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h2 className="text-2xl font-bold">Review Check</h2>
                    <p className="text-muted-foreground text-sm">
                        {attempt.topic} • {new Date(attempt.date).toLocaleDateString()}
                    </p>
                </div>
                <div className="ml-auto flex items-center gap-3">
                    <div className="text-right">
                        <span className="block text-xl font-bold">
                            {attempt.type === 'mcq'
                                ? `${attempt.score}/${attempt.total}`
                                : (attempt.codingPassed ? 'Passed' : 'Failed')
                            }
                        </span>
                        <span className="text-xs text-muted-foreground uppercase">Result</span>
                    </div>
                </div>
            </div>

            {attempt.type === 'mcq' && attempt.questions ? (
                <div className="space-y-6">
                    {attempt.questions.map((question, idx) => {
                        const userAnswer = attempt.userAnswers?.[question.id];
                        const isCorrect = userAnswer === question.correct;

                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className={cn(
                                    "bg-card/50 border rounded-2xl p-6 shadow-sm",
                                    isCorrect ? "border-green-200 dark:border-green-900/30" : "border-red-200 dark:border-red-900/30"
                                )}
                            >
                                <div className="flex gap-4">
                                    <div className="shrink-0 mt-1">
                                        {isCorrect ? (
                                            <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center">
                                                <CheckCircle2 size={18} />
                                            </div>
                                        ) : (
                                            <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center">
                                                <XCircle size={18} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-lg mb-4">{question.question}</h3>
                                        <div className="grid gap-3">
                                            {question.options.map((opt: string, optIdx: number) => {
                                                const isSelected = userAnswer === optIdx;
                                                const isActualCorrect = question.correct === optIdx;

                                                let style = "border-border bg-card/50 opacity-70";
                                                let icon = null;

                                                if (isActualCorrect) {
                                                    style = "border-green-500 bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400 font-medium opacity-100";
                                                    icon = <CheckCircle2 size={16} />;
                                                } else if (isSelected) {
                                                    style = "border-red-500 bg-red-50 dark:bg-red-900/10 text-red-700 dark:text-red-400 font-medium opacity-100";
                                                    icon = <XCircle size={16} />;
                                                }

                                                return (
                                                    <div
                                                        key={optIdx}
                                                        className={cn(
                                                            "p-4 rounded-xl border flex items-center justify-between text-sm transition-colors",
                                                            style
                                                        )}
                                                    >
                                                        <span>{opt}</span>
                                                        {icon}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {!isCorrect && (
                                            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg text-sm text-blue-700 dark:text-blue-300 flex items-start gap-2">
                                                <AlertCircle size={16} className="mt-0.5" />
                                                <span>
                                                    <strong>Correct Answer:</strong> {question.options[question.correct]}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            ) : attempt.type === 'coding' && attempt.codingChallenge ? (
                <div className="space-y-6">
                    <div className="bg-card border border-border p-6 rounded-2xl">
                        <div className="flex items-center gap-2 text-primary mb-4">
                            <Code2 size={20} />
                            <span className="font-semibold">{attempt.codingChallenge.language} Challenge</span>
                        </div>
                        <h3 className="text-xl font-bold mb-4">{attempt.codingChallenge.title}</h3>
                        <p className="text-muted-foreground mb-6">{attempt.codingChallenge.description}</p>

                        <div className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-sm text-foreground mb-2">Your Solution</h4>
                                <div className="bg-zinc-950 p-4 rounded-xl overflow-x-auto">
                                    <pre className="text-zinc-300 font-mono text-sm">
                                        <code>{attempt.userCode}</code>
                                    </pre>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mt-4">
                                <span className={cn(
                                    "px-3 py-1 rounded-full text-xs font-bold uppercase",
                                    attempt.codingPassed
                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                )}>
                                    {attempt.codingPassed ? "All Tests Passed" : "Execution Failed"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-10 text-muted-foreground">
                    Detailed review data unavailable for this attempt.
                </div>
            )}
        </div>
    );
}
