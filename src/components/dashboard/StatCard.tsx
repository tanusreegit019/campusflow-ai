import { type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    icon: LucideIcon;
    delay?: number;
}

export function StatCard({ title, value, subValue, icon: Icon, delay = 0 }: StatCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay }}
            className="p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow group"
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <h3 className="text-2xl font-bold mt-1 group-hover:scale-105 transition-transform origin-left">{value}</h3>
                    {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/20 text-white">
                    <Icon size={20} />
                </div>
            </div>
        </motion.div>
    );
}
