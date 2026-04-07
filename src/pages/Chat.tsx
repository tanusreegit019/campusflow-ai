import { useState, useRef, useEffect } from 'react';
import { Send, Mic, Paperclip, Bot, User, Sparkles, Bookmark, Copy, Plus, X, Camera } from 'lucide-react';
import { MarkdownText } from '../components/ui/MarkdownText';
import { useStore } from '../store/useStore';
import { useToast as useToastStore } from '../store/useToastStore';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { cn } from '../lib/utils';

interface Message {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: Date;
}

export default function Chat() {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [messages, setMessages] = useState<Message[]>([]);
    const [currentChatId, setCurrentChatId] = useState<string | null>(null);
    const [input, setInput] = useState('');
    const [mode, setMode] = useState<'Basic' | 'Detailed' | 'Code'>('Basic');
    const [attachment, setAttachment] = useState<string | null>(null); // Image (DataURL)
    const [textAttachment, setTextAttachment] = useState<{ name: string; content: string } | null>(null); // Text/Code
    const [isListening, setIsListening] = useState(false);
    const [showModeMenu, setShowModeMenu] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const startCamera = async () => {
        try {
            setShowCamera(true);
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            streamRef.current = stream;
        } catch (err) {
            console.error("Error accessing camera:", err);
            useToastStore.getState().addToast("Could not access camera. Please check permissions.", "error");
            setShowCamera(false);
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setShowCamera(false);
    };

    const captureImage = () => {
        if (videoRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg');
                setAttachment(dataUrl);
                setTextAttachment(null);
                stopCamera();
            }
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchChats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/chat', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.data.data.length === 0) {
                setMessages([{
                    id: '1',
                    role: 'ai',
                    content: "Hello! I'm your AI study assistant. I can help you summarize notes, explain complex topics, or quiz you on your subjects. How can I help you today?",
                    timestamp: new Date()
                }]);
            } else {
                // Load most recent chat
                loadChatHistory(res.data.data[0]._id);
            }
        } catch (error) {
            console.error('Failed to load chats:', error);
        }
    };

    const loadChatHistory = async (id: string) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:5000/api/chat/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCurrentChatId(res.data.data._id);
            setMessages(res.data.data.messages);
        } catch (error) {
            console.error('Failed to load chat history:', error);
            useToastStore.getState().addToast("Failed to load conversation", "error");
        }
    };

    useEffect(() => {
        fetchChats();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const [isLoading, setIsLoading] = useState(false);

    // Auto-resize textarea
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [input]);

    const handleSend = async () => {
        if ((!input.trim() && !attachment && !textAttachment) || isLoading) return;

        const currentAttachment = attachment;
        const currentTextFile = textAttachment;
        const currentInput = input;

        // Reset inputs immediately
        setInput('');
        setAttachment(null);
        setTextAttachment(null);
        setIsLoading(true);

        // Construct display content
        let displayContent = currentInput;
        if (currentTextFile) {
            displayContent += `\n\n📄 **File:** ${currentTextFile.name}`;
        }
        if (currentAttachment) {
            displayContent += '\n[Image Attached]';
        }

        const updatedMessages: Message[] = [
            ...messages,
            {
                id: Date.now().toString(),
                role: 'user',
                content: displayContent,
                timestamp: new Date()
            }
        ];

        setMessages(updatedMessages);

        try {
            // --- API Integration Start ---
            const token = localStorage.getItem('token');
            let res;

            if (currentChatId) {
                // Send to existing chat
                res = await axios.post(
                    `http://localhost:5000/api/chat/${currentChatId}/message`,
                    { message: displayContent, mode },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } else {
                // Create new chat
                res = await axios.post(
                    'http://localhost:5000/api/chat',
                    { message: displayContent, mode },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setCurrentChatId(res.data.data._id); // Save newly created chat ID
            }

            const serverChat = res.data.data;

            setMessages(serverChat.messages); // Server is Source of Truth
            fetchChats(); // Refresh sidebar history
            // --- API Integration End ---

        } catch (error: any) {
            console.error("Chat Error:", error);
            useToastStore.getState().addToast("AI Error: " + (error.message || "Unknown error"), "error");

            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: `⚠️ Error: ${error.message || "Connection failed"}. \n\nPlease check your settings and API key.`,
                timestamp: new Date()
            }]);
        } finally {
            setIsLoading(false);
            scrollToBottom();
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Handle Images
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setAttachment(reader.result as string);
                    setTextAttachment(null); // Valid: Replace text if image selected? Or allow both? Let's allow one at a time to keep UI simple for now.
                };
                reader.readAsDataURL(file);
            }
            // Handle Text/Code files
            else if (
                file.type.startsWith('text/') ||
                /\.(js|ts|tsx|jsx|json|md|css|html|py|c|cpp|h|java|txt|csv)$/i.test(file.name)
            ) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const content = reader.result as string;
                    setTextAttachment({ name: file.name, content });
                    setAttachment(null);
                    useToastStore.getState().addToast(`Attached ${file.name}`, 'success');
                };
                reader.readAsText(file);
            }
            // Handle Unsupported (PDF, Zip, etc) for now
            else {
                useToastStore.getState().addToast(`File ${file.name} is not supported yet.`, 'error');
            }

            e.target.value = '';
        }
    };

    const toggleVoiceInput = () => {
        if (isListening) {
            (window as any).recognition?.stop();
            setIsListening(false);
            return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            useToastStore.getState().addToast("Voice input is not supported in this browser.", 'error');
            return;
        }

        const recognition = new SpeechRecognition();
        (window as any).recognition = recognition; // Store to stop later

        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(true);
            useToastStore.getState().addToast("Listening...", "info");
        };

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            if (transcript) {
                setInput(prev => {
                    const separator = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
                    return prev + separator + transcript;
                });
            }
        };

        recognition.onerror = (event: any) => {
            console.error("Speech Error", event.error);
            setIsListening(false);
            if (event.error === 'not-allowed') {
                useToastStore.getState().addToast("Microphone access denied. Please allow permissions.", "error");
            } else {
                useToastStore.getState().addToast("Voice input error. Please try again.", "error");
            }
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        try {
            recognition.start();
        } catch (e) {
            console.error("Failed to start recognition", e);
            setIsListening(false);
        }
    };

    return (
        <div className="flex h-[calc(100vh-theme(spacing.8))] gap-6">
            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                {/* Chat Header */}
                <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 text-primary rounded-lg">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h2 className="font-semibold">Study Assistant</h2>
                            <p className="text-xs text-muted-foreground w-16 truncate sm:w-auto">Always here to help</p>
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "flex gap-4 max-w-3xl mx-auto group", // Added group for hover effects
                                msg.role === 'user' ? "flex-row-reverse" : ""
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                                msg.role === 'ai' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                            )}>
                                {msg.role === 'ai' ? <Bot size={18} /> : <User size={18} />}
                            </div>

                            <div className="max-w-[80%] space-y-2">
                                <div className={cn(
                                    "p-4 rounded-2xl text-sm leading-relaxed shadow-sm overflow-hidden",
                                    msg.role === 'ai'
                                        ? "bg-card border border-border text-foreground rounded-tl-none"
                                        : "bg-primary text-primary-foreground rounded-tr-none"
                                )}>
                                    {msg.role === 'ai' ? (
                                        <MarkdownText content={msg.content} />
                                    ) : (
                                        <div className="whitespace-pre-wrap">
                                            {msg.content}
                                        </div>
                                    )}
                                </div>

                                {/* AI Message Actions */}
                                {msg.role === 'ai' && (
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity px-2">
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(msg.content);
                                                useToastStore.getState().addToast('Message copied to clipboard', 'success');
                                            }}
                                            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                                            title="Copy full message"
                                        >
                                            <Copy size={14} />
                                            <span>Copy</span>
                                        </button>
                                        <div className="w-px h-3 bg-border" />
                                        <button
                                            onClick={() => {
                                                // Generate Smart Title
                                                let title = `AI Chat - ${new Date().toLocaleDateString()}`;

                                                // 1. Try header or bold text from AI response
                                                const contentLines = msg.content.split('\n');
                                                const headerMatch = contentLines.find(line => line.trim().startsWith('#') || line.trim().startsWith('**'));

                                                if (headerMatch) {
                                                    title = headerMatch.replace(/^[#*]+/, '').replace(/[*]+$/, '').trim();
                                                } else {
                                                    // 2. Try previous user message
                                                    const msgIndex = messages.findIndex(m => m.id === msg.id);
                                                    if (msgIndex > 0) {
                                                        const prevMsg = messages[msgIndex - 1];
                                                        if (prevMsg.role === 'user') {
                                                            title = prevMsg.content.slice(0, 50).trim() + (prevMsg.content.length > 50 ? '...' : '');
                                                        }
                                                    }
                                                }

                                                useStore.getState().addNote({
                                                    id: Date.now().toString(),
                                                    title,
                                                    content: msg.content,
                                                    folderId: 'general',
                                                    updated: 'Just now',
                                                    tags: ['ai-chat']
                                                });
                                                useToastStore.getState().addToast('Saved to Notes', 'success');
                                            }}
                                            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                                        >
                                            <Bookmark size={14} />
                                            <span>Save to Notes</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-border bg-background">
                    <div className="max-w-3xl mx-auto space-y-3">
                        {/* Image Preview */}
                        {attachment && (
                            <div className="relative inline-block">
                                <img src={attachment} alt="Attachment" className="h-20 w-auto rounded-lg border border-border" />
                                <button
                                    onClick={() => setAttachment(null)}
                                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                                >
                                    <div className="w-3 h-3 flex items-center justify-center">×</div>
                                </button>
                            </div>
                        )}

                        {/* Text File Preview */}
                        {textAttachment && (
                            <div className="relative inline-flex items-center gap-3 bg-muted p-3 rounded-xl border border-border">
                                <div className="p-2 bg-background rounded-lg border border-border">
                                    <Paperclip size={18} className="text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">{textAttachment.name}</p>
                                    <p className="text-xs text-muted-foreground">Ready to analyze</p>
                                </div>
                                <button
                                    onClick={() => setTextAttachment(null)}
                                    className="p-1 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors ml-2"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        {isLoading && (
                            <div className="text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                                <Sparkles size={12} className="animate-spin" /> AI is thinking...
                            </div>
                        )}

                        <div className="relative group flex gap-2 items-end">
                            {/* Hidden Inputs */}
                            <input
                                type="file"
                                className="hidden"
                                id="file-upload"
                                onChange={handleFileSelect}
                            />

                            {/* Plus Menu Button */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowModeMenu(prev => !prev)}
                                    className={cn(
                                        "p-3 rounded-xl transition-all mb-1",
                                        showModeMenu ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                    )}
                                    title="More Options"
                                >
                                    {showModeMenu ? <X size={20} /> : <Plus size={20} />}
                                </button>

                                {/* Popup Menu */}
                                <AnimatePresence>
                                    {showModeMenu && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute bottom-full left-0 mb-3 w-48 bg-popover border border-border rounded-xl shadow-lg overflow-hidden flex flex-col p-1 z-20"
                                        >
                                            <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                                AI Mode: {mode}
                                            </div>
                                            {(['Basic', 'Detailed', 'Code'] as const).map((m) => (
                                                <button
                                                    key={m}
                                                    onClick={() => {
                                                        setMode(m);
                                                        setShowModeMenu(false);
                                                    }}
                                                    className={cn(
                                                        "px-3 py-2 text-sm text-left rounded-lg transition-colors",
                                                        mode === m ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-foreground"
                                                    )}
                                                >
                                                    {m}
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <button
                                onClick={() => document.getElementById('file-upload')?.click()}
                                className="p-3 text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition-colors mb-1"
                                title="Attach File"
                            >
                                <Paperclip size={20} />
                            </button>

                            <button
                                onClick={startCamera}
                                className="p-3 text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition-colors mb-1"
                                title="Use Camera"
                            >
                                <Camera size={20} />
                            </button>

                            <textarea
                                ref={textareaRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                placeholder={isListening ? "Listening..." : "Ask anything..."}
                                className="flex-1 bg-muted/50 border-0 rounded-2xl px-4 py-3 resize-none focus:ring-2 focus:ring-primary/20 min-h-[50px] max-h-[200px]"
                                rows={1}
                            />

                            {/* Buttons */}
                            <div className="flex items-center gap-1 mb-1">
                                <button
                                    onClick={toggleVoiceInput}
                                    className={cn(
                                        "p-3 rounded-xl transition-all",
                                        isListening ? "bg-red-100 text-red-600 animate-pulse" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                    )}
                                    title="Voice Input"
                                >
                                    <Mic size={20} />
                                </button>
                                <button
                                    onClick={handleSend}
                                    disabled={(!input.trim() && !attachment) || isLoading}
                                    className="p-3 bg-primary text-primary-foreground rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                                >
                                    <Send size={20} />
                                </button>
                            </div>
                        </div>
                        <p className="text-center text-xs text-muted-foreground">
                            AI can make mistakes. Verify important information.
                        </p>
                    </div>
                </div>
            </div>

            {/* Camera Modal */}
            <AnimatePresence>
                {showCamera && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                    >
                        <div className="bg-card w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                            <div className="p-4 border-b border-border flex justify-between items-center">
                                <h3 className="font-semibold text-lg">Take a Photo</h3>
                                <button onClick={stopCamera} className="p-2 hover:bg-muted rounded-full">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="relative bg-black aspect-video flex items-center justify-center overflow-hidden">
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="p-6 flex justify-center gap-4 bg-muted/30">
                                <button
                                    onClick={stopCamera}
                                    className="px-6 py-2.5 rounded-xl border border-border hover:bg-muted transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={captureImage}
                                    className="px-8 py-2.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2 font-medium"
                                >
                                    <Camera size={18} />
                                    Capture
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
}
