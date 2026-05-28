import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const ParticleField = ({ particleCount = 20 }) => {
    const particles = Array.from({ length: particleCount }, (_, i) => ({
        id: i,
        size: Math.random() * 3 + 1,
        left: Math.random() * 100,
        delay: Math.random() * 30,
        duration: Math.random() * 20 + 20,
        opacity: Math.random() * 0.5 + 0.2,
    }));

    return (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
            {particles.map((particle) => (
                <motion.div
                    key={particle.id}
                    className="absolute rounded-full"
                    style={{
                        width: `${particle.size}px`,
                        height: `${particle.size}px`,
                        left: `${particle.left}%`,
                        top: '100%',
                        background: `radial-gradient(circle, rgba(99, 102, 241, ${particle.opacity}), transparent)`,
                        boxShadow: `0 0 ${particle.size * 4}px rgba(99, 102, 241, ${particle.opacity * 0.5})`,
                    }}
                    animate={{
                        y: [0, -window.innerHeight - 100],
                        x: [0, Math.sin(particle.id) * 50],
                        opacity: [0, particle.opacity, particle.opacity, 0],
                    }}
                    transition={{
                        duration: particle.duration,
                        delay: particle.delay,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
            ))}
        </div>
    );
};

export default ParticleField;
