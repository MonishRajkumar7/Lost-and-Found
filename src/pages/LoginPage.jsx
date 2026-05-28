import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/ui/GlassCard';
import GravityOrb from '../components/ui/GravityOrb';

const LoginPage = () => {
    const [step, setStep] = useState('email'); // email | otp
    const navigate = useNavigate();

    const handleEmailSubmit = (e) => {
        e.preventDefault();
        setStep('otp');
    };

    const handleOtpSubmit = (e) => {
        e.preventDefault();
        navigate('/dashboard');
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <GravityOrb color="#eab308" position="top-[-10%] right-[30%]" size="w-[400px] h-[400px]" opacity={0.15} />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                <GlassCard className="p-10 border-white/20">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold mb-2">Institutional Access</h2>
                        <p className="text-gray-400 text-sm">Log in with your campus ID to continue</p>
                    </div>

                    {step === 'email' ? (
                        <form onSubmit={handleEmailSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                    <input
                                        type="email"
                                        placeholder="student@university.edu"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-12 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
                                        required
                                    />
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                                Send Verification Code
                                <ArrowRight size={18} />
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleOtpSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300 ml-1">Enter OTP</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                    <input
                                        type="text"
                                        placeholder="• • • • • •"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-12 py-3 text-white text-center tracking-[0.5em] text-lg focus:outline-none focus:border-blue-500/50 transition-all"
                                        required
                                    />
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                                Verify & Enter
                                <ArrowRight size={18} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep('email')}
                                className="w-full text-sm text-gray-500 hover:text-white transition-colors"
                            >
                                Back to Email
                            </button>
                        </form>
                    )}
                </GlassCard>
            </motion.div>
        </div>
    );
};

export default LoginPage;
