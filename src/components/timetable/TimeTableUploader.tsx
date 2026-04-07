import React, { useState, useRef } from 'react';
import { Upload, X, Loader2, FileText, Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendMessageToGroq } from '../../services/groqService';
import { type ClassSession } from '../../store/useStore';
import { cn } from '../../lib/utils';

interface TimeTableUploaderProps {
    isOpen: boolean;
    onClassesParsed: (classes: Omit<ClassSession, 'id' | 'reminder'>[]) => void;
    onClose: () => void;
}

export const TimeTableUploader: React.FC<TimeTableUploaderProps> = ({ isOpen, onClassesParsed, onClose }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type.startsWith('image/')) {
            handleFileSelect(droppedFile);
        } else {
            setError("Please upload an image file (PNG, JPG).");
        }
    };

    const handleFileSelect = (selectedFile: File) => {
        setError(null);
        setFile(selectedFile);
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(selectedFile);
    };

    const processImage = async () => {
        if (!preview) return;

        setIsProcessing(true);
        setError(null);

        try {
            console.log("Sending image to Groq for analysis...");
            const response = await sendMessageToGroq(
                [{ role: 'user', content: "Extract class sessions from this timetable image." }],
                'TimeTable',
                preview
            );

            console.log("Groq Raw Response:", response);

            // Clean response to ensure valid JSON
            const jsonString = response.replace(/```json/g, '').replace(/```/g, '').trim();

            let parsedData;
            try {
                parsedData = JSON.parse(jsonString);
            } catch (e) {
                console.error("JSON Parse Error:", e);
                console.error("Failed JSON String:", jsonString);
                throw new Error("Failed to parse AI response. The image might be unclear.");
            }

            if (Array.isArray(parsedData) && parsedData.length > 0) {
                // Basic validation
                const validClasses = parsedData.filter((c: any) => c.subject && c.day && c.startTime && c.endTime);

                if (validClasses.length > 0) {
                    onClassesParsed(validClasses);
                } else {
                    setError("No valid classes found in the image. Please try a clearer image.");
                }
            } else {
                setError("Could not extract structure. Please try again.");
            }

        } catch (err: any) {
            console.error("Processing failed:", err);
            setError(err.message || "Failed to process image. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="w-full max-w-lg bg-white rounded-xl shadow-xl overflow-hidden"
                    >
                        <div className="flex items-center justify-between p-4 border-b">
                            <h2 className="text-lg font-semibold flex items-center gap-2">
                                <Upload size={20} className="text-primary" />
                                AI Schedule Import
                            </h2>
                            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6">
                            <AnimatePresence mode="wait">
                                {!file ? (
                                    <motion.div
                                        key="upload-area"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className={cn(
                                            "border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer",
                                            isDragging ? "border-primary bg-primary/5" : "border-gray-200 hover:border-primary/50 hover:bg-gray-50",
                                            error ? "border-red-300 bg-red-50" : ""
                                        )}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                                            <FileText size={32} />
                                        </div>
                                        <h3 className="font-medium text-gray-900 mb-1">Click to upload or drag & drop</h3>
                                        <p className="text-sm text-gray-500 mb-4">Upload a screenshot or photo of your timetable</p>
                                        <p className="text-xs text-gray-400">Supports PNG, JPG</p>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                                        />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="preview-area"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="space-y-4"
                                    >
                                        <div className="relative rounded-lg overflow-hidden border bg-gray-900 aspect-video flex items-center justify-center">
                                            {preview && (
                                                <img src={preview} alt="Preview" className="max-w-full max-h-full object-contain" />
                                            )}
                                            <button
                                                onClick={() => setFile(null)}
                                                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>

                                        {error && (
                                            <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-center gap-2">
                                                <AlertCircle size={16} />
                                                {error}
                                            </div>
                                        )}

                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => setFile(null)}
                                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                                disabled={isProcessing}
                                            >
                                                Use Different Image
                                            </button>
                                            <button
                                                onClick={processImage}
                                                disabled={isProcessing}
                                                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                                            >
                                                {isProcessing ? (
                                                    <>
                                                        <Loader2 size={18} className="animate-spin" />
                                                        Analyzing...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Check size={18} />
                                                        Process Schedule
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
