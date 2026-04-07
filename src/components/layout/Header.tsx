import { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    Zap,
    Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useStore } from '../../store/useStore';
import { NAV_ITEMS } from '../../config/navigation';

export function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const location = useLocation();

    // Store
    const quickLinks = useStore((state) => state.quickLinks);
    const toggleQuickLink = useStore((state) => state.toggleQuickLink);

    // Derived state
    const currentNavItem = NAV_ITEMS.find(item => item.path === location.pathname);
    const currentTitle = currentNavItem?.label || 'CampusFlow AI';
    const isCurrentPageLinked = currentNavItem ? quickLinks.includes(currentNavItem.path) : false;

    // Filter NAV_ITEMS based on quickLinks
    const enabledLinks = NAV_ITEMS.filter(item => quickLinks.includes(item.path));

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleToggleLink = () => {
        if (currentNavItem) {
            toggleQuickLink(currentNavItem.path);
        }
    };

    return (
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm px-6 flex items-center justify-between z-30 sticky top-0">
            <div className="flex items-center gap-3">
                <h1 className="text-lg font-semibold text-foreground">{currentTitle}</h1>
                {currentNavItem && (
                    <button
                        onClick={handleToggleLink}
                        className={cn(
                            "text-muted-foreground hover:text-yellow-500 transition-colors duration-200",
                            isCurrentPageLinked && "text-yellow-500 fill-yellow-500"
                        )}
                        title={isCurrentPageLinked ? "Remove from Quick Links" : "Add to Quick Links"}
                    >
                        <Star size={18} className={cn("transition-all", isCurrentPageLinked && "fill-current")} />
                    </button>
                )}
            </div>

            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={cn(
                        "p-2 rounded-full transition-all duration-200 relative group",
                        isOpen ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground"
                    )}
                    title="Quick Links"
                >
                    <Zap size={20} className={cn("transition-transform duration-300", isOpen && "scale-110 fill-current")} />
                </button>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className="absolute right-0 top-full mt-2 w-56 bg-popover border border-border rounded-xl shadow-lg shadow-black/5 overflow-hidden py-1 z-50 origin-top-right"
                        >
                            <div className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider bg-muted/30">
                                Quick Navigation
                            </div>
                            <div className="p-1">
                                {enabledLinks.length > 0 ? (
                                    enabledLinks.map((link) => (
                                        <NavLink
                                            key={link.path}
                                            to={link.path}
                                            onClick={() => setIsOpen(false)}
                                            className={({ isActive }) => cn(
                                                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                                                isActive
                                                    ? "bg-primary/10 text-primary font-medium"
                                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                            )}
                                        >
                                            <link.icon size={16} />
                                            {link.label}
                                        </NavLink>
                                    ))
                                ) : (
                                    <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                                        No quick links yet. Add some by clicking the star icon on any page!
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </header>
    );
}
