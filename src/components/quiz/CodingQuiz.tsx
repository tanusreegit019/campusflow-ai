import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, CheckCircle2, XCircle, Lightbulb, Code2, Loader2, Bug } from 'lucide-react';
import type { CodingQuestion } from '../../lib/quizGenerator';
import { cn } from '../../lib/utils';
import { sendMessageToGroq } from '../../services/groqService';
import axios from 'axios';

import { useStore } from '../../store/useStore';

interface CodingQuizProps {
    quizId: string;
    question: CodingQuestion;
    onComplete: (result: { correctCount: number; wrongCount: number; totalQuestions: number; percentageScore: number }) => void;
}

export function CodingQuiz({ quizId, question, onComplete }: CodingQuizProps) {
    const { addQuizAttempt } = useStore();
    const [code, setCode] = useState(question.starterCode);
    const [isRunning, setIsRunning] = useState(false);
    const [result, setResult] = useState<{ passed: boolean; output: string } | null>(null);
    const [showHint, setShowHint] = useState(false);
    const [hintIndex, setHintIndex] = useState(0);

    const languageExtensions: Record<string, string> = {
        Python: 'py',
        JavaScript: 'js',
        TypeScript: 'ts',
        Java: 'java',
        'C++': 'cpp',
        C: 'c',
        'C#': 'cs',
        Ruby: 'rb',
        Go: 'go',
        Rust: 'rs',
        Swift: 'swift',
        Kotlin: 'kt',
        PHP: 'php'
    };

    const handleRunCode = async () => {
        setIsRunning(true);
        setResult(null);

        try {
            const prompt = `
You are a strict code execution engine and grader.
User Code (${question.language}):
\`\`\`${question.language}
${code}
\`\`\`

Problem: ${question.description}

Test Cases:
${JSON.stringify(question.testCases)}

Action:
1. "Execute" the code mentally against the test cases.
2. Determine if it passes ALL test cases.
3. If it fails, explain EXACTLY why (e.g., "Test case 2 failed: Input '5', Expected '25', Got '10'").
4. If it has syntax errors, report them clearly.

Return a STRICT JSON object:
{
  "passed": boolean,
  "output": "Console output or error message. Be concise but helpful."
}
`;
            const response = await sendMessageToGroq([{ role: 'user', content: prompt }], 'Quiz');
            const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
            const evaluation = JSON.parse(cleanedResponse);

            setResult(evaluation);

            if (evaluation.passed) {
                let finalScore = 1;
                let finalTotal = 1;

                try {
                    const token = localStorage.getItem('token');
                    const res = await axios.post(
                        `http://localhost:5000/api/quizzes/${quizId}/submit`,
                        { userCode: code },
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );
                    if (res.data.success && res.data.result) {
                        finalScore = res.data.result.correctCount;
                        finalTotal = res.data.result.totalQuestions;
                    }
                } catch (error) {
                    console.error("Failed to submit coding attempt to backend:", error);
                }

                // Save Attempt locally for memory store history
                addQuizAttempt({
                    id: Date.now().toString(),
                    date: new Date().toISOString(),
                    type: 'coding',
                    topic: question.title,
                    score: finalScore,
                    total: finalTotal,
                    codingChallenge: question,
                    userCode: code,
                    codingPassed: true
                });

                let finalCorrectCount = finalScore;
                let finalWrongCount = finalTotal - finalScore;
                let finalPercentage = finalTotal > 0 ? Math.round((finalScore / finalTotal) * 100) : 0;

                setTimeout(() => {
                    onComplete({ correctCount: finalCorrectCount, wrongCount: finalWrongCount, totalQuestions: finalTotal, percentageScore: finalPercentage });
                }, 2000);
            }

        } catch (error) {
            setResult({ passed: false, output: "Error evaluating code. Please try again." });
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div className="max-w-[1600px] mx-auto h-[calc(100vh-100px)] flex gap-6 pb-6 mt-2">
            {/* Left Panel: Problem Description */}
            <div className="w-1/3 flex flex-col gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-card/60 backdrop-blur-md border border-border/50 rounded-3xl p-6 flex-1 overflow-y-auto shadow-sm"
                >
                    <div className="flex items-center gap-2 text-primary mb-6 bg-primary/10 w-fit px-3 py-1 rounded-full">
                        <Code2 size={16} />
                        <span className="font-bold text-xs uppercase tracking-wider">{question.language} Challenge</span>
                    </div>

                    <h2 className="text-3xl font-bold mb-4 leading-tight">{question.title}</h2>
                    <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                        <p className="whitespace-pre-wrap text-base">{question.description}</p>
                    </div>

                    <div className="mt-8 space-y-4">
                        <div className="flex items-center gap-2 text-foreground font-semibold">
                            <Bug size={18} className="text-primary" /> Test Cases
                        </div>
                        <div className="space-y-3">
                            {question.testCases.map((tc, i) => (
                                <div key={i} className="bg-muted/40 border border-border/50 p-4 rounded-xl text-sm font-mono transition-colors hover:bg-muted/60">
                                    <div className="flex gap-2 mb-1">
                                        <span className="text-muted-foreground w-12 shrink-0">In:</span>
                                        <span className="text-foreground">{tc.input}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="text-muted-foreground w-12 shrink-0">Out:</span>
                                        <span className="text-primary font-bold">{tc.expectedOutput}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Hints */}
                    <div className="mt-8">
                        <AnimatePresence mode="wait">
                            {!showHint ? (
                                <motion.button
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    onClick={() => setShowHint(true)}
                                    className="flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400 hover:text-amber-500 transition-colors bg-amber-50 dark:bg-amber-900/10 px-4 py-2 rounded-lg"
                                >
                                    <Lightbulb size={16} /> Show Hint
                                </motion.button>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 p-5 rounded-2xl text-sm text-amber-800 dark:text-amber-300 relative"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-bold flex items-center gap-2"><Lightbulb size={16} /> Hint {hintIndex + 1}</span>
                                        {hintIndex < question.hints.length - 1 && (
                                            <button onClick={() => setHintIndex(h => h + 1)} className="text-xs font-bold hover:underline">Next Hint &rarr;</button>
                                        )}
                                    </div>
                                    <p className="leading-relaxed">{question.hints[hintIndex]}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>

            {/* Right Panel: Code Editor */}
            <div className="w-2/3 flex flex-col gap-4">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex-1 bg-zinc-950 border border-border/50 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative group"
                >
                    <div className="bg-zinc-900/50 backdrop-blur px-5 py-3 border-b border-border/10 flex items-center justify-between">
                        <div className="flex gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500/50" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                            <div className="w-3 h-3 rounded-full bg-green-500/50" />
                        </div>
                        <span className="text-xs text-zinc-500 font-mono">main.{languageExtensions[question.language] || 'txt'}</span>
                    </div>
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="flex-1 w-full bg-transparent text-zinc-300 font-mono text-sm p-6 outline-none resize-none leading-relaxed selection:bg-primary/30"
                        spellCheck={false}
                    />
                </motion.div>

                {/* Console / Output */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-48 bg-card/60 backdrop-blur-md border border-border/50 rounded-3xl p-5 shadow-sm flex flex-col"
                >
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                            Terminal Output
                        </span>
                        {result && (
                            <motion.span
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className={cn("text-xs font-bold flex items-center gap-1.5 px-3 py-1 rounded-full", result.passed ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400")}
                            >
                                {result.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {result.passed ? "Test Cases Passed" : "Execution Failed"}
                            </motion.span>
                        )}
                    </div>
                    <div className="flex-1 bg-muted/30 rounded-xl p-4 font-mono text-xs overflow-y-auto border border-border/30">
                        {isRunning ? (
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Loader2 size={14} className="animate-spin" /> Compiling and executing...
                            </div>
                        ) : result ? (
                            <span className={cn("whitespace-pre-wrap", result.passed ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400")}>{result.output}</span>
                        ) : (
                            <span className="text-muted-foreground/40 italic">Ready to execute. Press run to test your code.</span>
                        )}
                    </div>
                </motion.div>

                <div className="flex justify-end">
                    <button
                        onClick={handleRunCode}
                        disabled={isRunning}
                        className={cn(
                            "px-8 py-4 rounded-2xl font-bold text-lg flex items-center gap-2 transition-all shadow-xl shadow-primary/20",
                            isRunning
                                ? "bg-muted text-muted-foreground cursor-not-allowed"
                                : "bg-gradient-to-r from-primary to-indigo-600 text-white hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]"
                        )}
                    >
                        {isRunning ? <Loader2 size={20} className="animate-spin" /> : <Play size={20} className="fill-current" />}
                        {isRunning ? "Evaluating..." : "Run Code"}
                    </button>
                </div>
            </div>
        </div>
    );
}
