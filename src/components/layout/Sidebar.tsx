import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LogOut,
    BrainCircuit,
    Settings,
    PanelLeftClose,
    PanelLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useStore } from '../../store/useStore';
import { NAV_ITEMS } from '../../config/navigation';

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const { user, logout } = useStore();

    const sidebarItems = NAV_ITEMS.filter(item => !['/settings', '/profile'].includes(item.path));

    return (
        <motion.aside
            initial={false}
            animate={{ width: collapsed ? 80 : 280 }}
            className="h-screen bg-card border-r border-border relative flex flex-col z-20"
        >
            {/* Header */}
            <div className="p-6 flex items-center justify-between">
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-3 overflow-hidden"
                        >
                            <div className="bg-gradient-to-tr from-primary to-blue-600 p-2 rounded-lg text-white shadow-lg shadow-primary/25 shrink-0">
                                <BrainCircuit size={20} className="stroke-[2.5px]" />
                            </div>
                            <span className="font-bold text-xl tracking-tight whitespace-nowrap">
                                <span className="text-foreground">Campus</span>
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">Flow</span>
                                <span className="text-foreground ml-1">AI</span>
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                    {collapsed ? <PanelLeft size={20} /> : <PanelLeftClose size={20} />}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
                {sidebarItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => cn(
                            "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 group relative overflow-hidden text-sm",
                            isActive
                                ? "bg-primary/10 text-primary font-medium"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                    >
                        <item.icon size={20} className="flex-shrink-0" />
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="whitespace-nowrap"
                                >
                                    {item.label}
                                </motion.span>
                            )}
                        </AnimatePresence>

                        {/* Active Indicator */}
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full opacity-0 transition-opacity duration-200 group-[.active]:opacity-100" />
                    </NavLink>
                ))}
            </nav>

            {/* Footer Actions */}
            <div className="p-3 border-t border-border space-y-1">
                <button
                    onClick={() => document.documentElement.classList.toggle('dark')}
                    className="flex w-full items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-200 text-sm"
                >
                    <div className="w-5 h-5 rounded-full border border-current flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-current dark:bg-transparent" />
                    </div>
                    {!collapsed && <span>Toggle Theme</span>}
                </button>

                <NavLink
                    to="/settings"
                    className={({ isActive }) => cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 text-sm",
                        isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                >
                    <Settings size={20} />
                    {!collapsed && <span>Settings</span>}
                </NavLink>

                <div className="pt-2 mt-2 border-t border-border flex items-center gap-2 px-3 py-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                        {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0)}
                    </div>
                    {!collapsed && (
                        <NavLink to="/profile" className="flex-1 overflow-hidden hover:opacity-80 transition-opacity text-left">
                            <p className="text-sm font-medium truncate">{user.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{user.role}</p>
                        </NavLink>
                    )}
                    {!collapsed && (
                        <button
                            onClick={() => {
                                logout();
                                window.location.href = '/login';
                            }}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                            title="Sign Out"
                        >
                            <LogOut size={18} />
                        </button>
                    )}
                </div>
            </div>
        </motion.aside>
    );
}
