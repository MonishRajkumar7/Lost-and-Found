/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                gravity: {
                    dark: '#0a0a12',
                    surface: '#151522',
                    orb: '#3b82f6',
                    gold: '#eab308',
                    text: '#f3f4f6',
                    muted: '#9ca3af',
                },
                cosmic: {
                    void: '#050510',
                    deep: '#0a0a1a',
                    nebula: '#1a1a3e',
                    stellar: '#6366f1',
                    aurora: '#8b5cf6',
                    halo: '#fbbf24',
                    pulse: '#10b981',
                }
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'glow': 'glow 2s ease-in-out infinite alternate',
                'orbit': 'orbit 20s linear infinite',
                'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
                'particle-drift': 'particle-drift 30s linear infinite',
                'halo': 'halo 4s ease-in-out infinite alternate',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                glow: {
                    'from': { boxShadow: '0 0 10px -10px #3b82f6' },
                    'to': { boxShadow: '0 0 20px 5px #3b82f6' }
                },
                orbit: {
                    '0%': { transform: 'rotate(0deg) translateX(100px) rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg) translateX(100px) rotate(-360deg)' },
                },
                'pulse-glow': {
                    '0%, 100%': {
                        boxShadow: '0 0 20px rgba(99, 102, 241, 0.3), 0 0 40px rgba(99, 102, 241, 0.1)',
                        opacity: '0.8'
                    },
                    '50%': {
                        boxShadow: '0 0 30px rgba(99, 102, 241, 0.5), 0 0 60px rgba(99, 102, 241, 0.2)',
                        opacity: '1'
                    },
                },
                'particle-drift': {
                    '0%': { transform: 'translateY(0) translateX(0)' },
                    '50%': { transform: 'translateY(-100vh) translateX(50px)' },
                    '100%': { transform: 'translateY(-200vh) translateX(0)' },
                },
                halo: {
                    '0%': {
                        boxShadow: '0 0 20px rgba(251, 191, 36, 0.4), 0 0 40px rgba(251, 191, 36, 0.2), inset 0 0 20px rgba(251, 191, 36, 0.1)'
                    },
                    '100%': {
                        boxShadow: '0 0 40px rgba(251, 191, 36, 0.6), 0 0 80px rgba(251, 191, 36, 0.3), inset 0 0 30px rgba(251, 191, 36, 0.2)'
                    },
                },
            }
        },
    },
    plugins: [],
}
