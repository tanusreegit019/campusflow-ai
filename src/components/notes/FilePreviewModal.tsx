import { X, Download, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

interface FilePreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    file: {
        name: string;
        type: string;
        data: string; // Base64 data
    } | null;
}

export function FilePreviewModal({ isOpen, onClose, file }: FilePreviewModalProps) {
    if (!isOpen || !file) return null;

    const renderContent = () => {
        // Image Preview
        if (file.type.startsWith('image/')) {
            return (
                <div className="flex items-center justify-center p-4 h-full bg-black/5">
                    <img
                        src={file.data}
                        alt={file.name}
                        className="max-w-full max-h-[80vh] object-contain rounded shadow-lg"
                    />
                </div>
            );
        }

        // PDF Preview
        if (file.type === 'application/pdf') {
            return (
                <iframe
                    src={file.data}
                    className="w-full h-full rounded bg-white shadow-sm"
                    title={file.name}
                />
            );
        }

        // Text/Code Preview
        if (file.type.startsWith('text/') ||
            file.name.match(/\.(json|js|jsx|ts|tsx|css|html|py|java|c|cpp|h|md)$/i)) {

            let content = "Loading...";
            try {
                // Decode base64 content
                const base64Content = file.data.split(',')[1];
                if (base64Content) {
                    content = atob(base64Content);
                }
            } catch (e) {
                content = "Error decoding text file.";
            }

            return (
                <div className="p-6 bg-muted/30 h-full overflow-auto">
                    <pre className="p-4 bg-card rounded-lg border border-border overflow-x-auto text-sm font-mono whitespace-pre-wrap">
                        {content}
                    </pre>
                </div>
            );
        }

        // Fallback for unsupported types
        return (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8">
                <div className="w-24 h-24 bg-muted/50 rounded-full flex items-center justify-center mb-6">
                    <FileText size={48} className="opacity-50" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Preview Not Available</h3>
                <p className="text-sm max-w-xs text-center mb-8">
                    This file type ({file.type || 'unknown'}) cannot be previewed directly.
                    Please download the file to view it.
                </p>
                <a
                    href={file.data}
                    download={file.name}
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                    <Download size={20} />
                    Download File
                </a>
            </div>
        );
    };

    return createPortal(
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-5xl h-[90vh] bg-background border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-border bg-card">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="bg-primary/10 p-2 rounded text-primary shrink-0">
                                <FileText size={20} />
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-medium truncate">{file.name}</h3>
                                <p className="text-xs text-muted-foreground">{file.type}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={file.data}
                                download={file.name}
                                className="p-2 text-muted-foreground hover:text-primary hover:bg-muted rounded-full transition-colors"
                                title="Download"
                            >
                                <Download size={20} />
                            </a>
                            <button onClick={onClose} className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-full transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-hidden bg-muted/10 relative">
                        {renderContent()}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>,
        document.body
    );
}
