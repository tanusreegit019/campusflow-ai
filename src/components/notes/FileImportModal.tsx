import { useState } from 'react';
import { X, File, Folder as FolderIcon, Upload } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

interface FileImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (folderId: string) => void;
    files: File[];
}

export function FileImportModal({ isOpen, onClose, onImport, files }: FileImportModalProps) {
    const { folders } = useStore();
    const [selectedFolderId, setSelectedFolderId] = useState<string>(folders[0]?.id || 'general');

    if (!isOpen) return null;

    return createPortal(
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-card border border-border rounded-xl shadow-xl w-full max-w-md overflow-hidden"
                >
                    <div className="flex items-center justify-between p-4 border-b border-border">
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                            <Upload size={20} className="text-primary" />
                            Import Files
                        </h3>
                        <button onClick={onClose} className="p-1 hover:bg-muted rounded-full">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-4 space-y-4">
                        <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1 block">
                                Files to Import ({files.length})
                            </label>
                            <div className="max-h-40 overflow-y-auto border border-border rounded-lg bg-muted/30 p-2 space-y-2">
                                {files.map((file, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-sm p-2 bg-background rounded border border-border">
                                        <File size={16} className="text-muted-foreground shrink-0" />
                                        <span className="truncate">{file.name}</span>
                                        <span className="text-xs text-muted-foreground ml-auto shrink-0">
                                            {(file.size / 1024).toFixed(1)} KB
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1 block">
                                Select Destination Folder
                            </label>
                            <div className="grid gap-2">
                                {folders.map((folder) => (
                                    <button
                                        key={folder.id}
                                        onClick={() => setSelectedFolderId(folder.id)}
                                        className={`flex items-center gap-3 w-full px-3 py-2 text-sm rounded-lg border transition-all ${selectedFolderId === folder.id
                                            ? 'bg-primary/10 border-primary text-primary font-medium'
                                            : 'bg-background border-border hover:bg-muted'
                                            }`}
                                    >
                                        <FolderIcon size={16} className={folder.type === 'papers' ? "text-blue-500" : "text-amber-500"} />
                                        {folder.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border-t border-border flex justify-end gap-2 bg-muted/20">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => onImport(selectedFolderId)}
                            className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
                        >
                            Import {files.length} File{files.length !== 1 && 's'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>,
        document.body
    );
}
