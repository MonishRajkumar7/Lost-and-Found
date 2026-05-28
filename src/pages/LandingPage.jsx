import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Search, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import GravityOrb from '../components/ui/GravityOrb';

const LandingPage = () => {
    return (
        <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center pt-20 pb-10 px-4">
            <GravityOrb color="#6366f1" position="top-[-10%] left-[-10%]" size="w-[500px] h-[500px]" />
            <GravityOrb color="#8b5cf6" position="bottom-[-10%] right-[-10%]" size="w-[600px] h-[600px]" />

            <div className="relative z-10 max-w-4xl w-full text-center space-y-8">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <span className="inline-block px-4 py-1 rounded-full bg-cosmic-stellar/10 border border-cosmic-stellar/20 text-cosmic-stellar text-sm font-medium mb-6 backdrop-blur-md animate-pulse-glow">
                        The Recovery Universe
                    </span>
                    <h1 className="text-6xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
                        Lost & Found. <br />
                        <span className="text-cosmic bg-gradient-to-r from-cosmic-stellar via-cosmic-aurora to-cosmic-stellar bg-clip-text text-transparent animate-glow">Reimagined.</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                        Your campus becomes a recovery universe that aligns lost items back to you.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12"
                >
                    <Link to="/report?type=lost">
                        <button className="group relative px-8 py-4 bg-cosmic-stellar hover:bg-cosmic-stellar/90 rounded-xl font-semibold text-lg transition-all duration-300 btn-glow">
                            <span className="flex items-center gap-2">
                                I Lost Something
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </span>
                            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cosmic-stellar/0 via-white/20 to-cosmic-stellar/0 opacity-0 group-hover:opacity-100 transition-opacity blur-xl" />
                        </button>
                    </Link>
                    <Link to="/report?type=found">
                        <button className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-semibold text-lg transition-all duration-300 backdrop-blur-md flex items-center gap-2 hover-lift glass-glow-hover">
                            I Found Something
                        </button>
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left">
                    <FeatureCard
                        icon={MapPin}
                        title="Gravity Fields"
                        desc="Smart campus zones that pull related items closer through intelligent location mapping."
                        delay={0.4}
                    />
                    <FeatureCard
                        icon={Search}
                        title="Orbital AI"
                        desc="Context-aware alignment engine that understands your item beyond keywords."
                        delay={0.5}
                    />
                    <FeatureCard
                        icon={ShieldCheck}
                        title="Halo Trust"
                        desc="Verified identities and behavior scoring for secure recovery events."
                        delay={0.6}
                    />
                </div>
            </div>
        </div>
    );
};

const FeatureCard = ({ icon: Icon, title, desc, delay }) => (
    <GlassCard delay={delay} className="group">
        <div className="w-12 h-12 rounded-lg bg-cosmic-stellar/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:animate-pulse-glow">
            <Icon className="text-cosmic-stellar" size={24} />
        </div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
    </GlassCard>
);

export default LandingPage;
