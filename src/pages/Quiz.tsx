import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QuizSetup } from '../components/quiz/QuizSetup';
import { ActiveQuiz } from '../components/quiz/ActiveQuiz';
import { CodingQuiz } from '../components/quiz/CodingQuiz';
import { QuizResults } from '../components/quiz/QuizResults';
import { QuizHistory } from '../components/quiz/QuizHistory';
import { QuizReview } from '../components/quiz/QuizReview';
import type { Question, CodingQuestion } from '../lib/quizGenerator';
import { useToast } from '../store/useToastStore';
import { useStore } from '../store/useStore';
import type { QuizAttempt } from '../store/useStore';

type QuizState = 'setup' | 'active' | 'coding' | 'results' | 'history' | 'review';

export default function Quiz() {
    const [state, setState] = useState<QuizState>('setup');
    const [questions, setQuestions] = useState<Question[]>([]);
    const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
    const [codingQuestion, setCodingQuestion] = useState<CodingQuestion | null>(null);
    const { addToast } = useToast();
    const { quizHistory } = useStore();

    const [scoreData, setScoreData] = useState<{ correctCount: number; wrongCount: number; totalQuestions: number; percentageScore: number } | null>(null);
    const [selectedAttempt, setSelectedAttempt] = useState<QuizAttempt | null>(null);

    const handleStart = (generatedQuestions: Question[], quizId: string) => {
        setQuestions(generatedQuestions);
        setActiveQuizId(quizId);
        setState('active');
        addToast("Quiz started! Good luck.", "info");
    };

    const handleStartCoding = (question: CodingQuestion) => {
        setCodingQuestion(question);
        setState('coding');
        addToast("Coding Challenge Started!", "info");
    };

    const handleComplete = (result: { correctCount: number; wrongCount: number; totalQuestions: number; percentageScore: number }) => {
        setScoreData(result);
        setState('results');
        addToast("Session completed! Results saved.", "success");
    };

    const handleReview = (attempt: QuizAttempt) => {
        setSelectedAttempt(attempt);
        setState('review');
    };

    const handleLatestReview = () => {
        // Find the most recent attempt
        if (quizHistory.length > 0) {
            handleReview(quizHistory[0]);
        }
    };

    return (
        <div className="min-h-[calc(100vh-80px)] w-full relative overflow-hidden flex flex-col">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50 mix-blend-screen" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl opacity-50 mix-blend-screen" />
            </div>

            <main className="flex-1 flex flex-col relative z-10 p-4 md:p-8">
                <AnimatePresence mode="wait">
                    {state === 'setup' && (
                        <motion.div
                            key="setup"
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -20, scale: 0.95 }}
                            transition={{ duration: 0.3 }}
                            className="flex-1 flex flex-col justify-center max-w-5xl mx-auto w-full"
                        >
                            <QuizSetup
                                onStart={handleStart}
                                onStartCoding={handleStartCoding}
                                onHistoryClick={() => setState('history')}
                            />
                        </motion.div>
                    )}

                    {state === 'active' && (
                        <motion.div
                            key="active"
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -50 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="flex-1 flex flex-col justify-center max-w-4xl mx-auto w-full"
                        >
                            <ActiveQuiz
                                quizId={activeQuizId!}
                                questions={questions}
                                topic="Generative Quiz"
                                onComplete={handleComplete}
                            />
                        </motion.div>
                    )}

                    {state === 'coding' && codingQuestion && activeQuizId && (
                        <motion.div
                            key="coding"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="flex-1 h-full"
                        >
                            <CodingQuiz
                                quizId={activeQuizId}
                                question={codingQuestion}
                                onComplete={handleComplete}
                            />
                        </motion.div>
                    )}

                    {state === 'results' && (
                        <motion.div
                            key="results"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="flex-1 flex items-center justify-center"
                        >
                            <QuizResults
                                result={scoreData}
                                onRetry={() => setState('setup')}
                                onReview={handleLatestReview}
                            />
                        </motion.div>
                    )}

                    {state === 'history' && (
                        <motion.div
                            key="history"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="flex-1 w-full"
                        >
                            <QuizHistory
                                onBack={() => setState('setup')}
                                onReview={handleReview}
                            />
                        </motion.div>
                    )}

                    {state === 'review' && selectedAttempt && (
                        <motion.div
                            key="review"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex-1 w-full"
                        >
                            <QuizReview
                                attempt={selectedAttempt}
                                onBack={() => setState('history')}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}
