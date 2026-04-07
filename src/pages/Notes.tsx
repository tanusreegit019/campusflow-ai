import React, { useState, useEffect } from "react";
import axios from "axios";
import {
    Folder as FolderIcon,
    Search,
    Plus,
    Trash2,
    FileText,
    Download,
    Eye
} from "lucide-react";
import { useToast } from "../store/useToastStore";

// Types
interface Folder {
    _id: string;
    name: string;
    createdAt: string;
}

interface Note {
    _id: string;
    title: string;
    content?: string;
    subject: string;
    folder: string | { _id: string; name: string };
    fileUrl?: string;
    createdAt: string;
    isPublic: boolean;
}

export default function Notes() {
    const token = localStorage.getItem("token");
    const { addToast } = useToast();

    const [folders, setFolders] = useState<Folder[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);

    // UI State
    const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
    const [selectedNote, setSelectedNote] = useState<Note | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    // Initial Fetch
    useEffect(() => {
        if (token) {
            fetchFolders();
            fetchNotes();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const fetchFolders = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/folders", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFolders(res.data.data);
        } catch (error) {
            console.error("Failed to fetch folders", error);
            addToast("Failed to fetch folders", "error");
        }
    };

    const fetchNotes = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/notes", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotes(res.data.data);
        } catch (error) {
            console.error("Failed to fetch notes", error);
            addToast("Failed to fetch notes", "error");
        }
    };

    const handleCreateFolder = async () => {
        const name = prompt("Enter new folder name:");
        if (!name?.trim()) return;

        try {
            const res = await axios.post(
                "http://localhost:5000/api/folders",
                { name: name.trim() },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setFolders([res.data.data, ...folders]);
            addToast("Folder created successfully", "success");
        } catch (error: any) {
            console.error("Failed to create folder", error);
            addToast(error?.response?.data?.message || "Failed to create folder", "error");
        }
    };

    const handleDeleteFolder = async (folderId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this folder? All associated notes might be orphaned.")) return;

        try {
            await axios.delete(`http://localhost:5000/api/folders/${folderId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFolders(folders.filter(f => f._id !== folderId));
            if (selectedFolderId === folderId) {
                setSelectedFolderId(null);
                setSelectedNote(null);
            }
            addToast("Folder deleted successfully", "success");
        } catch (error: any) {
            console.error("Failed to delete folder", error);
            addToast(error?.response?.data?.message || "Failed to delete folder", "error");
        }
    };

    const handleUploadNote = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!selectedFolderId) {
            addToast("Please select a folder first before uploading a note.", "error");
            e.target.value = ""; // reset input
            return;
        }

        const formData = new FormData();
        formData.append("title", file.name);
        formData.append("content", "");
        formData.append("subject", "General");
        formData.append("folder", selectedFolderId);
        formData.append("isPublic", "false");
        formData.append("file", file);

        try {
            setIsUploading(true);
            await axios.post("http://localhost:5000/api/notes", formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                    // Axios automatically sets Content-Type to multipart/form-data
                }
            });
            await fetchNotes(); // Refresh notes list
            addToast("Note uploaded successfully!", "success");
        } catch (error: any) {
            console.error("Upload failed", error);
            addToast(error?.response?.data?.message || "Failed to upload note", "error");
        } finally {
            setIsUploading(false);
            e.target.value = ""; // reset input
        }
    };

    const handleDeleteNote = async (noteId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this note?")) return;

        try {
            await axios.delete(`http://localhost:5000/api/notes/${noteId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotes(notes.filter(n => n._id !== noteId));
            if (selectedNote?._id === noteId) {
                setSelectedNote(null);
            }
            addToast("Note deleted successfully", "success");
        } catch (error: any) {
            console.error("Failed to delete note", error);
            addToast(error?.response?.data?.message || "Failed to delete note", "error");
        }
    };

    // Derived state Filter
    const filteredNotes = notes
        .filter(n => {
            if (!selectedFolderId) return false;
            const nFolderId = typeof n.folder === "object" && n.folder !== null ? (n.folder as any)._id : n.folder;
            return nFolderId === selectedFolderId;
        })
        .filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="flex h-[calc(100vh-theme(spacing.8))] gap-6 p-6">
            {/* LEFT COLUMN: Folders */}
            <div className="w-1/4 flex flex-col bg-card border rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4 border-b">
                    <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <FolderIcon size={20} className="text-primary" />
                        Folders
                    </h2>
                    <button
                        onClick={handleCreateFolder}
                        className="w-full flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-medium transition-colors hover:bg-primary/90"
                    >
                        <Plus size={18} />
                        <span>New Folder</span>
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {folders.length === 0 ? (
                        <p className="p-4 text-sm text-muted-foreground text-center">No folders found.</p>
                    ) : (
                        folders.map((folder) => (
                            <div
                                key={folder._id}
                                onClick={() => {
                                    setSelectedFolderId(folder._id);
                                    setSelectedNote(null);
                                }}
                                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${selectedFolderId === folder._id
                                    ? "bg-primary text-white"
                                    : "hover:bg-muted"
                                    }`}
                            >
                                <div className="flex items-center gap-3 truncate">
                                    <FolderIcon size={18} className={selectedFolderId === folder._id ? "text-white" : "text-muted-foreground"} />
                                    <span className="font-medium truncate">{folder.name}</span>
                                </div>
                                <button
                                    onClick={(e) => handleDeleteFolder(folder._id, e)}
                                    className={`p-1.5 rounded-md transition-colors ${selectedFolderId === folder._id
                                        ? "hover:bg-white/20 text-white"
                                        : "hover:bg-destructive/10 text-destructive border border-transparent"
                                        }`}
                                    title="Delete folder"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* MIDDLE COLUMN: Notes List */}
            <div className="w-1/3 flex flex-col bg-card border rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-muted/30">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-lg flex items-center gap-2">
                            <FileText size={20} className="text-primary" />
                            Notes
                        </h2>
                        <div>
                            <input
                                type="file"
                                id="note-upload"
                                className="hidden"
                                onChange={handleUploadNote}
                            />
                            <label
                                htmlFor="note-upload"
                                className={`flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl font-medium transition-colors ${!selectedFolderId ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:bg-primary/90"
                                    }`}
                                onClick={(e) => {
                                    if (!selectedFolderId) {
                                        e.preventDefault();
                                        addToast("Please select a folder first before uploading a note.", "error");
                                    }
                                }}
                            >
                                {isUploading ? (
                                    <span className="animate-pulse">Uploading...</span>
                                ) : (
                                    <>
                                        <Plus size={16} />
                                        Upload
                                    </>
                                )}
                            </label>
                        </div>
                    </div>
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border-input bg-background border focus:ring-2 focus:ring-primary focus:outline-none transition-shadow text-sm"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                    {!selectedFolderId ? (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-6 text-center">
                            <FolderIcon size={48} className="mb-4 opacity-20" />
                            <p>Select a folder to view its notes</p>
                        </div>
                    ) : filteredNotes.length === 0 ? (
                        <div className="p-6 text-center text-sm text-muted-foreground">
                            {searchQuery ? "No notes match your search." : "No notes in this folder. Upload one!"}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredNotes.map((note) => (
                                <div
                                    key={note._id}
                                    onClick={() => setSelectedNote(note)}
                                    className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedNote?._id === note._id
                                        ? "border-primary bg-primary/5 shadow-sm"
                                        : "border-border hover:border-primary/50 hover:bg-accent/50"
                                        }`}
                                >
                                    <div className="flex justify-between items-start gap-2 mb-2">
                                        <h4 className="font-semibold line-clamp-1 flex-1">
                                            {note.title}
                                        </h4>
                                        <button
                                            onClick={(e) => handleDeleteNote(note._id, e)}
                                            className="text-muted-foreground hover:text-destructive p-1 rounded transition-colors"
                                            title="Delete note"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span className="bg-muted px-2 py-1 rounded-md">{note.subject}</span>
                                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* RIGHT COLUMN: Note Preview */}
            <div className="flex-1 flex flex-col bg-card border rounded-2xl shadow-sm overflow-hidden">
                {selectedNote ? (
                    <div className="flex flex-col h-full overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-start bg-muted/10 shrink-0">
                            <div>
                                <h2 className="text-2xl font-bold mb-2 break-all">
                                    {selectedNote.title}
                                </h2>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">
                                        {selectedNote.subject}
                                    </span>
                                    <span>Added {new Date(selectedNote.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                            {selectedNote.fileUrl && (
                                <a
                                    href={`http://localhost:5000${selectedNote.fileUrl}`}
                                    download
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-xl font-medium transition-colors whitespace-nowrap"
                                >
                                    <Download size={18} />
                                    Download
                                </a>
                            )}
                        </div>

                        <div className="flex-1 p-6 overflow-y-auto bg-muted/5 relative">
                            {selectedNote.fileUrl ? (
                                <div className="h-full w-full rounded-xl border bg-background p-10 flex flex-col items-center justify-center shadow-sm">
                                    <FileText size={64} className="mb-4 text-muted-foreground/50" />
                                    <p className="mb-6 font-medium text-lg text-center">
                                        This note contains an attached file.
                                    </p>
                                    <a
                                        href={`http://localhost:5000${selectedNote.fileUrl}`}
                                        download
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-medium transition-colors"
                                    >
                                        <Download size={20} />
                                        Download File
                                    </a>
                                </div>
                            ) : (
                                <div className="h-full w-full rounded-xl border bg-background p-6 shadow-sm overflow-auto">
                                    <p className="whitespace-pre-wrap text-foreground leading-relaxed">
                                        {selectedNote.content || "No content available."}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-10 text-center">
                        <div className="w-24 h-24 rounded-full bg-muted/30 flex items-center justify-center mb-6">
                            <Eye size={48} className="text-muted-foreground/30" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Select a note to preview</h3>
                        <p className="max-w-xs text-sm">Click on any note from the list to view its contents or preview its attached file.</p>
                    </div>
                )}
            </div>
        </div>
    );
}