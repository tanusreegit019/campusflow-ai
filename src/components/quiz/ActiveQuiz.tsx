import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, CheckCircle2, XCircle, AlertCircle, ArrowRight } from 'lucide-react';
import type { Question } from '../../lib/quizGenerator';
import { cn } from '../../lib/utils';
import axios from 'axios';

import { useStore } from '../../store/useStore';

interface ActiveQuizProps {
    quizId: string;
    questions: Question[];
    topic: string;
    onComplete: (result: { correctCount: number; wrongCount: number; totalQuestions: number; percentageScore: number }) => void;
}

export function ActiveQuiz({ quizId, questions, topic, onComplete }: ActiveQuizProps) {
    const { addQuizAttempt } = useStore();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<number[]>(new Array(questions.length).fill(-1));
    const [verifiedAnswers, setVerifiedAnswers] = useState<number[]>(new Array(questions.length).fill(-1));
    const [timeLeft, setTimeLeft] = useState(30);
    const [isExiting, setIsExiting] = useState(false);
    const [isChecking, setIsChecking] = useState(false);

    const currentQuestion = questions[currentIndex];
    const hasAnswered = answers[currentIndex] !== -1;

    useEffect(() => {
        if (hasAnswered || isChecking) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    handleAnswer(-2); // Timeout
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [currentIndex, hasAnswered, isChecking]);

    const handleAnswer = async (optionIndex: number) => {
        if (hasAnswered || isChecking) return;

        setIsChecking(true);
        // We pause timer visually

        try {
            // First hit the backend to evaluate this single specific option
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/quizzes/${quizId}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ questionIndex: currentIndex })
            });

            if (!res.ok) throw new Error("Failed to evaluate answer.");
            const data = await res.json();
            const correctIndex = data.data.correctAnswerIndex;

            // Set verified correct answer locally for UI rendering
            const newVerifiedAnswers = [...verifiedAnswers];
            newVerifiedAnswers[currentIndex] = correctIndex;
            setVerifiedAnswers(newVerifiedAnswers);

            // Record user's actual answer intent
            const newAnswers = [...answers];
            newAnswers[currentIndex] = optionIndex;
            setAnswers(newAnswers);

            if (optionIndex === correctIndex) {
                const { default: confetti } = await import('canvas-confetti');
                confetti({
                    particleCount: 50,
                    spread: 60,
                    origin: { y: 0.7 },
                    colors: ['#22c55e', '#4ade80', '#86efac'],
                    disableForReducedMotion: true
                });
            }

        } catch (error) {
            console.error("Evaluation error:", error);
            // Fallback gracefully to allow progression if network fails (mark wrong)
            const newAnswers = [...answers];
            newAnswers[currentIndex] = optionIndex;
            setAnswers(newAnswers);
        } finally {
            setIsChecking(false);
        }
    };

    const handleNext = () => {
        setIsExiting(true);
        setTimeout(async () => {
            if (currentIndex < questions.length - 1) {
                setCurrentIndex(currentIndex + 1);
                setTimeLeft(30);
                setIsExiting(false);
            } else {
                // Construct User Answers Record
                const formattedAnswers = questions.map((q, idx) => ({
                    questionId: q.id || idx,
                    selectedIndex: answers[idx]
                }));

                let finalScore = 0;
                let finalCorrectCount = 0;
                let finalWrongCount = 0;
                let finalTotal = questions.length;
                let finalPercentage = 0;

                try {
                    const token = localStorage.getItem('token');
                    const res = await axios.post(
                        `http://localhost:5000/api/quizzes/${quizId}/submit`,
                        { answers: formattedAnswers },
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    if (res.data.success && res.data.result) {
                        finalScore = res.data.result.correctCount;
                        finalTotal = res.data.result.totalQuestions;
                        finalCorrectCount = res.data.result.correctCount;
                        finalWrongCount = res.data.result.wrongCount;
                        finalPercentage = res.data.result.percentageScore;
                    }
                } catch (error) {
                    console.error("Failed to submit quiz attempt payload to backend:", error);
                    // Fallback to local score computation if network fails entirely on submit
                    finalCorrectCount = answers.reduce((acc, ans, idx) => {
                        return acc + (ans === verifiedAnswers[idx] && ans !== -1 && ans !== -2 ? 1 : 0);
                    }, 0);
                    finalWrongCount = finalTotal - finalCorrectCount;
                    finalPercentage = finalTotal > 0 ? Math.round((finalCorrectCount / finalTotal) * 100) : 0;
                    finalScore = finalCorrectCount; // For legacy store
                }

                // Call local store attempt for memory rendering
                addQuizAttempt({
                    id: Date.now().toString(),
                    date: new Date().toISOString(),
                    type: 'mcq',
                    topic: topic,
                    score: finalScore,
                    total: finalTotal,
                    questions: questions,
                    userAnswers: formattedAnswers.reduce((acc, item) => { acc[item.questionId] = item.selectedIndex; return acc; }, {} as Record<number, number>)
                });

                onComplete({ correctCount: finalCorrectCount, wrongCount: finalWrongCount, totalQuestions: finalTotal, percentageScore: finalPercentage });
            }
        }, 300);
    };

    const progress = ((currentIndex + 1) / questions.length) * 100;

    return (
        <div className="w-full max-w-3xl mx-auto pb-12">
            {/* Header / Progress */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 bg-card/50 backdrop-blur-md border border-border/50 p-4 rounded-2xl shadow-sm"
            >
                <div className="flex items-center justify-between text-sm font-semibold mb-3">
                    <span className="text-muted-foreground">Question <span className="text-foreground text-base">{currentIndex + 1}</span><span className="text-muted-foreground/50 mx-1">/</span>{questions.length}</span>
                    <div className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors",
                        timeLeft < 10 ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 animate-pulse" : "bg-primary/10 text-primary"
                    )}>
                        <Timer size={14} /> {timeLeft}s remaining
                    </div>
                </div>
                <div className="h-2.5 w-full bg-muted/50 rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-gradient-to-r from-primary to-violet-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5, ease: "circOut" }}
                    />
                </div>
            </motion.div>

            {/* Question Card */}
            <div className="relative min-h-[400px]">
                <AnimatePresence mode="wait">
                    {!isExiting && (
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, x: 50, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -50, scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="bg-card border border-border rounded-3xl p-6 md:p-10 shadow-xl shadow-black/5"
                        >
                            <h2 className="text-2xl md:text-3xl font-bold mb-8 leading-tight text-foreground/90">
                                {currentQuestion.question}
                            </h2>

                            <div className="grid gap-4">
                                {currentQuestion.options.map((option, idx) => {
                                    const isSelected = answers[currentIndex] === idx;
                                    const verifiedCorrectForCurrent = verifiedAnswers[currentIndex];
                                    const isCorrect = verifiedCorrectForCurrent === idx;
                                    const showResult = hasAnswered;

                                    let variant = "border-border hover:border-primary/50 hover:bg-muted/30";
                                    let icon = <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30 group-hover:border-primary transition-colors" />;

                                    if (showResult) {
                                        if (isCorrect) {
                                            variant = "border-green-500 bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400";
                                            icon = <CheckCircle2 className="text-green-600 dark:text-green-400" />;
                                        } else if (isSelected) {
                                            variant = "border-red-500 bg-red-50 dark:bg-red-900/10 text-red-700 dark:text-red-400";
                                            icon = <XCircle className="text-red-600 dark:text-red-400" />;
                                        } else {
                                            variant = "border-border opacity-50 grayscale";
                                        }
                                    } else if (isSelected) {
                                        variant = "border-primary bg-primary/5 ring-1 ring-primary/20";
                                        icon = <div className="w-5 h-5 rounded-full border-[5px] border-primary transition-all" />;
                                    }

                                    return (
                                        <motion.button
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            key={idx}
                                            onClick={() => handleAnswer(idx)}
                                            disabled={hasAnswered || isChecking}
                                            whileHover={!hasAnswered && !isChecking ? { scale: 1.01, x: 4 } : {}}
                                            whileTap={!hasAnswered && !isChecking ? { scale: 0.98 } : {}}
                                            className={cn(
                                                "w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between group relative overflow-hidden",
                                                variant
                                            )}
                                        >
                                            <span className="font-semibold text-lg relative z-10">{option}</span>
                                            <div className="relative z-10">
                                                {icon}
                                            </div>
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {/* Feedback Footer */}
                            <AnimatePresence>
                                {hasAnswered && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                        animate={{ opacity: 1, height: 'auto', marginTop: 32 }}
                                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                        className="border-t border-border pt-6 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-2">
                                            {answers[currentIndex] === verifiedAnswers[currentIndex] && answers[currentIndex] >= 0 ? (
                                                <span className="text-green-600 font-bold flex items-center gap-2">
                                                    <CheckCircle2 size={20} /> Correct!
                                                </span>
                                            ) : (
                                                <span className="text-red-600 font-bold flex items-center gap-2">
                                                    <AlertCircle size={20} /> Incorrect
                                                </span>
                                            )}
                                            {answers[currentIndex] === -2 && <span className="text-muted-foreground ml-2">(Time's up)</span>}
                                        </div>

                                        <button
                                            onClick={handleNext}
                                            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/25 flex items-center gap-2"
                                        >
                                            {currentIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                                            <ArrowRight size={18} />
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
