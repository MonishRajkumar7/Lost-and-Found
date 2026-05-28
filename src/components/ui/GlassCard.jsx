import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const GlassCard = ({ children, className, hoverEffect = true, delay = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay }}
            whileHover={hoverEffect ? { y: -4 } : {}}
            className={cn(
                "glass-panel rounded-2xl p-6 relative overflow-hidden",
                hoverEffect && "glass-panel-hover cursor-pointer glass-glow glass-glow-hover hover-lift",
                className
            )}
        >
            {/* Subtle shine effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />

            {children}
        </motion.div>
    );
};

export default GlassCard;
