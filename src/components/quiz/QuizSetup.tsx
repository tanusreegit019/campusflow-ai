import { useState } from 'react';
import { Sliders, Clock, HelpCircle, Sparkles, Loader2, FileText, Upload, X, Check, BrainCircuit, Library, Code2, Play, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useToast } from '../../store/useToastStore';
import type { Question, CodingQuestion } from '../../lib/quizGenerator';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

interface QuizSetupProps {
    onStart: (questions: Question[], quizId: string) => void;
    onStartCoding: (question: CodingQuestion) => void;
    onHistoryClick: () => void;
}

export function QuizSetup({ onStart, onStartCoding, onHistoryClick }: QuizSetupProps) {
    const { notes } = useStore();
    const { addToast } = useToast();
    const [topic, setTopic] = useState("");
    const [difficulty, setDifficulty] = useState("Medium");
    const [count, setCount] = useState("5");
    const [mode, setMode] = useState<'mcq' | 'coding'>('mcq');
    const [language, setLanguage] = useState("Python");
    const [isGenerating, setIsGenerating] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [showNoteSelector, setShowNoteSelector] = useState(false);
    const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

    const handleFileSelect = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf,.doc,.docx,.txt';
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                setSelectedFile(file);
                setTopic("");
                setSelectedNoteId(null);
            }
        };
        input.click();
    };

    const handleNoteSelect = (noteId: string) => {
        setSelectedNoteId(noteId);
        setSelectedFile(null);
        setTopic("");
        setShowNoteSelector(false);
    };

    const handleGenerate = async () => {
        if (!topic && !selectedFile && !selectedNoteId) {
            addToast("Please enter a topic, select a note, or upload content.", "error");
            return;
        }

        setIsGenerating(true);
        try {
            let searchContext = topic;
            if (selectedFile) {
                searchContext = selectedFile.name;
            } else if (selectedNoteId) {
                const note = notes.find(n => n.id === selectedNoteId);
                if (note) searchContext = note.title;
            }

            const token = localStorage.getItem('token');
            const res = await axios.post(
                "http://localhost:5000/api/quizzes/generate",
                {
                    topic: searchContext,
                    difficulty,
                    type: mode,
                    numberOfQuestions: count,
                    language
                },
                {
                    headers: { Authorization: `Bearer ${token} ` }
                }
            );

            const generatedQuiz = res.data.data;

            if (mode === 'mcq') {
                // Keep the 'id' interface mapping required by frontend 
                const mappedQuestions = generatedQuiz.questions.map((q: any, i: number) => ({
                    ...q,
                    id: q._id || (i + 1)
                }));
                onStart(mappedQuestions, generatedQuiz._id);
            } else {
                onStartCoding(generatedQuiz.codingChallenge);
            }

        } catch (error: any) {
            console.error("Generation error:", error);
            addToast(error?.response?.data?.message || "Failed to generate quiz from backend. Please try again.", "error");
        } finally {
            setIsGenerating(false);
        }
    };

    const selectedNote = notes.find(n => n.id === selectedNoteId);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="space-y-8 pb-10">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold backdrop-blur-sm border border-primary/20 mb-3"
                    >
                        <BrainCircuit size={16} /> AI-Powered Assessment
                    </motion.div>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-primary to-gray-900 dark:from-white dark:via-primary dark:to-white">
                        Quiz Studio
                    </h1>
                </div>
                <button
                    onClick={onHistoryClick}
                    className="px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted transition-all font-semibold shadow-sm hover:shadow text-sm flex items-center gap-2"
                >
                    <Clock size={16} /> History
                </button>
            </div>

            <p className="text-muted-foreground text-lg max-w-lg leading-relaxed -mt-6 mb-8">
                Generate personalized quizzes from your notes, documents, or any topic instantly.
            </p>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid gap-8 max-w-4xl mx-auto"
            >
                {/* Mode Selection */}
                <motion.div variants={item} className="flex justify-center">
                    <div className="bg-muted/50 p-1.5 rounded-2xl flex gap-1 border border-border/50 backdrop-blur-sm">
                        {[
                            { id: 'mcq' as const, label: 'Multiple Choice', icon: Check },
                            { id: 'coding' as const, label: 'Coding Challenge', icon: Code2 }
                        ].map((m) => (
                            <button
                                key={m.id}
                                onClick={() => setMode(m.id)}
                                className={cn(
                                    "px-6 py-3 rounded-xl text-sm font-semibold transition-all flex items-center gap-2.5",
                                    mode === m.id
                                        ? "bg-background text-primary shadow-sm ring-1 ring-border"
                                        : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                                )}
                            >
                                <m.icon size={18} /> {m.label}
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* Source Selection Cards */}
                <motion.div variants={item} className="grid md:grid-cols-3 gap-5">
                    {/* Manual Topic */}
                    <div
                        onClick={() => { setSelectedFile(null); setSelectedNoteId(null); }}
                        className={cn(
                            "relative p-6 rounded-3xl border transition-all cursor-pointer group overflow-hidden bg-gradient-to-br from-card to-card/50 hover:shadow-xl",
                            !selectedFile && !selectedNoteId
                                ? "border-primary ring-2 ring-primary/20 shadow-lg shadow-primary/5"
                                : "border-border hover:border-primary/50 opacity-80 hover:opacity-100"
                        )}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform duration-300">
                                <Sparkles size={24} />
                            </div>
                            <h3 className="font-bold text-lg mb-1">Custom Topic</h3>
                            <p className="text-sm text-muted-foreground mb-6">Type any subject to generate questions</p>

                            <div className="relative mt-auto">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={16} />
                                <input
                                    type="text"
                                    placeholder={mode === 'coding' ? "e.g. Recursion, DP" : "e.g. History, Physics"}
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    disabled={!!selectedFile || !!selectedNoteId}
                                    className="w-full bg-background border border-border/50 rounded-xl pl-9 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium placeholder:text-muted-foreground/50"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Upload File */}
                    <div
                        onClick={handleFileSelect}
                        className={cn(
                            "relative p-6 rounded-3xl border transition-all cursor-pointer group overflow-hidden bg-gradient-to-br from-card to-card/50 hover:shadow-xl",
                            selectedFile
                                ? "border-blue-500 ring-2 ring-blue-500/20 shadow-lg shadow-blue-500/5"
                                : "border-border hover:border-blue-500/50 opacity-80 hover:opacity-100"
                        )}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                                <Upload size={24} />
                            </div>
                            <h3 className="font-bold text-lg mb-1">Upload File</h3>
                            <p className="text-sm text-muted-foreground mb-6">PDF, DOCX, TXT supported</p>

                            <div className="mt-auto">
                                {selectedFile ? (
                                    <div className="px-4 py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-xl text-sm font-semibold truncate flex items-center gap-2 border border-blue-100 dark:border-blue-800">
                                        <FileText size={16} /> {selectedFile.name}
                                    </div>
                                ) : (
                                    <div className="px-4 py-3 border border-dashed border-border rounded-xl text-sm text-center font-medium text-muted-foreground group-hover:text-blue-600 group-hover:border-blue-200 transition-colors">
                                        Click to browse files
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Select Note */}
                    <div
                        onClick={() => setShowNoteSelector(true)}
                        className={cn(
                            "relative p-6 rounded-3xl border transition-all cursor-pointer group overflow-hidden bg-gradient-to-br from-card to-card/50 hover:shadow-xl",
                            selectedNoteId
                                ? "border-amber-500 ring-2 ring-amber-500/20 shadow-lg shadow-amber-500/5"
                                : "border-border hover:border-amber-500/50 opacity-80 hover:opacity-100"
                        )}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                                <Library size={24} />
                            </div>
                            <h3 className="font-bold text-lg mb-1">From Notes</h3>
                            <p className="text-sm text-muted-foreground mb-6">Use your knowledge base</p>

                            <div className="mt-auto">
                                {selectedNote ? (
                                    <div className="px-4 py-3 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 rounded-xl text-sm font-semibold truncate flex items-center gap-2 border border-amber-100 dark:border-amber-800">
                                        <FileText size={16} /> {selectedNote.title}
                                    </div>
                                ) : (
                                    <div className="px-4 py-3 border border-dashed border-border rounded-xl text-sm text-center font-medium text-muted-foreground group-hover:text-amber-600 group-hover:border-amber-200 transition-colors">
                                        Select a note
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Settings Row */}
                <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-card/80 backdrop-blur-md border border-border p-6 rounded-3xl shadow-sm">
                    <div className="space-y-3">
                        <label className="text-sm font-semibold flex items-center gap-2 text-foreground/80">
                            <Sliders size={16} className="text-primary" /> Difficulty Level
                        </label>
                        <div className="flex bg-muted/50 p-1 rounded-xl border border-border/50">
                            {['Easy', 'Medium', 'Hard'].map((diff) => (
                                <button
                                    key={diff}
                                    onClick={() => setDifficulty(diff)}
                                    className={cn(
                                        "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
                                        difficulty === diff
                                            ? "bg-background shadow-sm text-primary font-semibold"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {diff}
                                </button>
                            ))}
                        </div>
                    </div>

                    {mode === 'mcq' ? (
                        <div className="space-y-3">
                            <label className="text-sm font-semibold flex items-center gap-2 text-foreground/80">
                                <HelpCircle size={16} className="text-primary" /> Question Count
                            </label>
                            <div className="relative">
                                <select
                                    value={count}
                                    onChange={(e) => setCount(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer hover:bg-muted/50 transition-colors font-medium"
                                >
                                    <option value="5">5 Questions</option>
                                    <option value="10">10 Questions</option>
                                    <option value="15">15 Questions</option>
                                    <option value="20">20 Questions</option>
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                                    <Sliders size={14} className="rotate-90" />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <label className="text-sm font-semibold flex items-center gap-2 text-foreground/80">
                                <Code2 size={16} className="text-primary" /> Programming Language
                            </label>
                            <div className="relative">
                                <select
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer hover:bg-muted/50 transition-colors font-medium"
                                >
                                    <option value="Python">Python</option>
                                    <option value="JavaScript">JavaScript</option>
                                    <option value="TypeScript">TypeScript</option>
                                    <option value="Java">Java</option>
                                    <option value="C++">C++</option>
                                    <option value="C">C</option>
                                    <option value="C#">C#</option>
                                    <option value="Ruby">Ruby</option>
                                    <option value="Go">Go</option>
                                    <option value="Rust">Rust</option>
                                    <option value="Swift">Swift</option>
                                    <option value="Kotlin">Kotlin</option>
                                    <option value="PHP">PHP</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div className="space-y-3">
                        <label className="text-sm font-semibold flex items-center gap-2 text-foreground/80">
                            <Clock size={16} className="text-primary" /> Time Limit
                        </label>
                        <div className="relative">
                            <select className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer hover:bg-muted/50 transition-colors font-medium"
                            >
                                <option>{mode === 'mcq' ? '30 Seconds / Question' : '15 Minutes Limit'}</option>
                                <option>{mode === 'mcq' ? '1 Minute / Question' : '30 Minutes Limit'}</option>
                                <option>No Time Limit</option>
                            </select>
                        </div>
                    </div>
                </motion.div>

                <motion.div variants={item} className="pt-4">
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="w-full bg-gradient-to-r from-primary to-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-primary/25 flex items-center justify-center gap-3 relative overflow-hidden group active:scale-[0.99]"
                    >
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        {isGenerating ? (
                            <>
                                <Loader2 className="animate-spin" size={24} /> Generating Challenge...
                            </>
                        ) : (
                            <>
                                <Play size={22} className="fill-current" /> Start Quiz Session
                            </>
                        )}
                    </button>
                    <p className="text-center text-xs text-muted-foreground mt-4 font-medium">
                        Powered by Groq AI • Estimated generation time: 2-5 seconds
                    </p>
                </motion.div>
            </motion.div>

            {/* Note Selector Modal */}
            <AnimatePresence>
                {showNoteSelector && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 min-h-[500px]">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setShowNoteSelector(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="w-full max-w-lg bg-card border border-border rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[600px] relative"
                        >
                            <div className="p-5 border-b border-border flex items-center justify-between bg-muted/30">
                                <h3 className="font-bold text-lg flex items-center gap-2"><Library size={20} className="text-primary" /> Select a Note</h3>
                                <button onClick={() => setShowNoteSelector(false)} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-3">
                                {notes.length === 0 ? (
                                    <div className="h-40 flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
                                        <FileText size={40} className="mb-3 opacity-20" />
                                        <p className="font-medium">No notes found</p>
                                        <p className="text-sm mt-1">Create a note first to generate a quiz from it.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {notes.map((note, index) => (
                                            <button
                                                key={`${note.id} -${index} `}
                                                onClick={() => handleNoteSelect(note.id)}
                                                className="w-full text-left p-4 hover:bg-muted/50 rounded-2xl transition-all flex items-center justify-between group border border-transparent hover:border-border/50"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-base truncate mb-1">{note.title}</p>
                                                    <p className="text-xs text-muted-foreground truncate flex items-center gap-2">
                                                        <Clock size={12} /> Last updated: {note.updated}
                                                    </p>
                                                </div>
                                                <div className="opacity-0 group-hover:opacity-100 transition-opacity pl-4">
                                                    <div className="p-2 bg-primary/10 text-primary rounded-full">
                                                        <Check size={16} />
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
