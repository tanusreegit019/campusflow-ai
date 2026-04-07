import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, User, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils';
import { useToast } from '../../store/useToastStore';

interface ImageSelectorProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (imageUrl: string) => void;
    currentImage: string;
    variant: 'avatar' | 'cover';
}

const PRESET_AVATARS = [
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Willow",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Bailey",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Trouble",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Midnight",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Garfield",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Boots",
    "https://api.dicebear.com/7.x/bottts/svg?seed=Sree",
    "https://api.dicebear.com/7.x/bottts/svg?seed=Cyber",
    "https://api.dicebear.com/7.x/micah/svg?seed=Create",
    "https://api.dicebear.com/7.x/notionists/svg?seed=Art"
];

const COVER_PRESETS = [
    "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1557682224-5b8590cd9ec5?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1614850523296-63c1a9299ecb?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1614853316476-de00d14cb1fc?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1614851099511-61b02fc299fa?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1614850523054-d0c75c742f56?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1611095973763-414019e72400?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=1000"
];

export function ImageSelector({ isOpen, onClose, onSelect, currentImage, variant }: ImageSelectorProps) {
    const { addToast } = useToast();
    const [activeTab, setActiveTab] = useState<'presets' | 'upload' | 'camera'>('presets');
    const [stream, setStream] = useState<MediaStream | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [uploadPreview, setUploadPreview] = useState<string | null>(null);

    // Stop camera when modal closes or tab changes
    useEffect(() => {
        if (!isOpen || activeTab !== 'camera') {
            stopCamera();
        }
    }, [isOpen, activeTab]);

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: 400, height: 400 }
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (error) {
            console.error("Camera access denied:", error);
            addToast("Could not access camera. Please check permissions.", "error");
        }
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            if (context) {
                // Set canvas dimensions to match video
                canvasRef.current.width = videoRef.current.videoWidth;
                canvasRef.current.height = videoRef.current.videoHeight;

                // Flip horizontally for mirror effect if needed, but let's keep it simple
                context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

                const dataUrl = canvasRef.current.toDataURL('image/png');
                onSelect(dataUrl);
                stopCamera();
                onClose();
                addToast("Photo captured successfully!", "success");
            }
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) { // 2MB limit
            addToast("File is too large. Please select an image under 2MB.", "error");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            setUploadPreview(result);
            // Optionally auto-select or let user confirm
        };
        reader.readAsDataURL(file);
    };

    const confirmUpload = () => {
        if (uploadPreview) {
            onSelect(uploadPreview);
            onClose();
            addToast(`${variant === 'avatar' ? 'Profile photo' : 'Cover image'} updated!`, "success");
        }
    };

    if (!isOpen) return null;

    return createPortal(
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-border bg-card">
                        <h3 className="font-bold text-lg">Choose {variant === 'avatar' ? 'Profile Photo' : 'Cover Image'}</h3>
                        <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex p-2 gap-2 bg-muted/30 border-b border-border">
                        {[
                            { id: 'presets', icon: User, label: 'Presets' },
                            { id: 'upload', icon: Upload, label: 'Upload File' },
                            { id: 'camera', icon: Camera, label: 'Camera' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={cn(
                                    "flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all",
                                    activeTab === tab.id
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <tab.icon size={16} />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content Area */}
                    <div className="p-6 overflow-y-auto min-h-[300px]">

                        {/* 1. Presets Tab */}
                        {activeTab === 'presets' && (
                            <div className={`grid ${variant === 'avatar' ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-2'} gap-4`}>
                                {(variant === 'avatar' ? PRESET_AVATARS : COVER_PRESETS).map((img, idx) => (
                                    <motion.button
                                        key={idx}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => {
                                            onSelect(img);
                                            onClose();
                                            addToast(`${variant === 'avatar' ? 'Avatar' : 'Cover'} updated!`, "success");
                                        }}
                                        className={cn(
                                            "rounded-xl overflow-hidden border-2 transition-all p-1",
                                            variant === 'avatar' ? "aspect-square" : "aspect-video",
                                            currentImage === img
                                                ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                                                : "border-transparent hover:border-border bg-muted/30"
                                        )}
                                    >
                                        <img src={img} alt={`Preset ${idx}`} className="w-full h-full object-cover rounded-lg" />
                                    </motion.button>
                                ))}
                            </div>
                        )}

                        {/* 2. Upload Tab */}
                        {activeTab === 'upload' && (
                            <div className="flex flex-col items-center justify-center h-full space-y-6">
                                {uploadPreview ? (
                                    <div className="text-center space-y-4">
                                        <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-primary shadow-xl mx-auto">
                                            <img src={uploadPreview} alt="Preview" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex gap-3 justify-center">
                                            <button
                                                onClick={() => setUploadPreview(null)}
                                                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={confirmUpload}
                                                className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
                                            >
                                                <Check size={16} /> Confirm
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full h-48 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center bg-muted/10 hover:bg-muted/20 transition-colors relative group">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileUpload}
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                        />
                                        <div className="p-4 bg-primary/10 rounded-full text-primary mb-3 group-hover:scale-110 transition-transform">
                                            <Upload size={32} />
                                        </div>
                                        <p className="font-medium text-foreground">Click to upload image</p>
                                        <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF (Max 2MB)</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* 3. Camera Tab */}
                        {activeTab === 'camera' && (
                            <div className="flex flex-col items-center h-full">
                                {stream ? (
                                    <div className="relative w-full max-w-sm aspect-video bg-black rounded-xl overflow-hidden mb-4 shadow-lg">
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
                                        />
                                    </div>
                                ) : (
                                    <div className="w-full max-w-sm aspect-video bg-black/90 rounded-xl flex flex-col items-center justify-center text-muted-foreground mb-4">
                                        <Camera size={48} className="mb-2 opacity-50" />
                                        <p className="text-sm">Camera preview will appear here</p>
                                    </div>
                                )}

                                <canvas ref={canvasRef} className="hidden" />

                                <div className="flex gap-3">
                                    {!stream ? (
                                        <button
                                            onClick={startCamera}
                                            className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
                                        >
                                            <Camera size={18} /> Start Camera
                                        </button>
                                    ) : (
                                        <div className="flex gap-3">
                                            <button
                                                onClick={stopCamera}
                                                className="px-4 py-2.5 bg-destructive/10 text-destructive rounded-xl font-medium hover:bg-destructive/20 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={capturePhoto}
                                                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
                                            >
                                                <Camera size={18} /> Capture Photo
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                    </div>
                </motion.div>
            </div>
        </AnimatePresence>,
        document.body
    );
}
