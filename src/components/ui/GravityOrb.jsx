import React from 'react';
import { motion } from 'framer-motion';

const GravityOrb = ({
    size = "w-64 h-64",
    color = "bg-blue-500",
    position = "top-0 left-0",
    animationDuration = 25
}) => {
    return (
        <motion.div
            className={`fixed ${position} ${size} rounded-full blur-[120px] opacity-20 pointer-events-none z-0`}
            style={{ backgroundColor: color }}
            animate={{
                scale: [1, 1.3, 1.1, 1],
                x: [0, 40, -20, 0],
                y: [0, -40, 20, 0],
                opacity: [0.15, 0.25, 0.2, 0.15],
            }}
            transition={{
                duration: animationDuration,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut"
            }}
        />
    );
};

export default GravityOrb;
