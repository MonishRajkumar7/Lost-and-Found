import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Bell, Clock, Compass } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import { useApp } from '../context/AppContext';

const ZONE_CONFIG = [
    { name: 'Library', color: 'bg-emerald-500' },
    { name: 'Canteen', color: 'bg-orange-500' },
    { name: 'Labs', color: 'bg-blue-500' },
    { name: 'Hostel', color: 'bg-purple-500' },
    { name: 'Sports', color: 'bg-red-500' },
    { name: 'Parking', color: 'bg-gray-500' },
];

const Dashboard = () => {
    const { user, items, getZoneStats } = useApp();
    const zoneStats = getZoneStats();
    const recentItems = items.slice(0, 5); // Simple recent list

    return (
        <div className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
            <header className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Recovery Universe</h1>
                    <p className="text-gray-400">Real-time signal tracking across gravity fields</p>
                </div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-cosmic-pulse/30">
                        <div className="w-2 h-2 rounded-full bg-cosmic-pulse signal-pulse" />
                        <span className="text-sm font-medium">Live Signals</span>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Zones Grid */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Compass size={20} className="text-cosmic-stellar" />
                        Gravity Fields
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {ZONE_CONFIG.map((zone, i) => (
                            <GlassCard key={zone.name} delay={i * 0.1} className="flex flex-col items-center justify-center py-8 gap-3 group">
                                <div className={`w-3 h-3 rounded-full ${zone.color} shadow-[0_0_15px_rgba(0,0,0,0.5)] group-hover:scale-125 transition-transform duration-300 animate-pulse-glow`} />
                                <h3 className="font-medium text-lg">{zone.name}</h3>
                                <span className="text-xs text-gray-500">{zoneStats[zone.name] || 0} items active</span>
                            </GlassCard>
                        ))}
                    </div>

                    <h2 className="text-lg font-semibold flex items-center gap-2 mt-8">
                        <Clock size={20} className="text-blue-400" />
                        Recent Activity
                    </h2>
                    <div className="space-y-4">
                        {recentItems.length === 0 ? (
                            <div className="text-gray-500 text-center py-8">No recent activity</div>
                        ) : (
                            recentItems.map((item, i) => (
                                <GlassCard key={item.id} delay={0.1} className="py-4 px-6 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center overflow-hidden">
                                            {item.image ? (
                                                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                            ) : (
                                                <MapPin size={18} className="text-blue-400" />
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="font-medium">{item.title}</h4>
                                            <p className="text-xs text-gray-400">
                                                {item.type === 'lost' ? 'Lost' : 'Found'} in {item.zone}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded ${item.type === 'lost' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                        {item.type}
                                    </span>
                                </GlassCard>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <GlassCard className={`bg-gradient-to-b ${user.level === 'Guardian' ? 'from-cosmic-halo/10' : 'from-cosmic-stellar/20'} to-transparent border-cosmic-stellar/20`}>
                        <div className="flex flex-col items-center text-center p-4">
                            <div className={`w-20 h-20 rounded-full bg-gradient-to-tr ${user.level === 'Guardian' ? 'from-cosmic-halo to-orange-500 halo-glow' : 'from-cosmic-stellar to-cosmic-pulse'} p-[2px] mb-4`}>
                                <div className="w-full h-full rounded-full bg-gravity-surface flex items-center justify-center overflow-hidden">
                                    <div className="text-2xl font-bold">MK</div>
                                </div>
                            </div>
                            <h3 className="font-bold text-lg">{user.name}</h3>
                            <div className="flex items-center gap-2 mt-1 mb-4">
                                <span className={`w-2 h-2 rounded-full ${user.level === 'Guardian' ? 'bg-yellow-400' : 'bg-emerald-400'}`} />
                                <span className={`text-sm ${user.level === 'Guardian' ? 'text-yellow-400' : 'text-emerald-400'}`}>{user.level}</span>
                            </div>
                            <div className="w-full h-px bg-white/10 my-2" />
                            <div className="grid grid-cols-2 w-full gap-4 mt-2">
                                <div>
                                    <div className="text-2xl font-bold">{user.recoveries}</div>
                                    <div className="text-xs text-gray-500">Recoveries</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold">{user.trustScore}%</div>
                                    <div className="text-xs text-gray-500">Halo Level</div>
                                </div>
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard>
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                            <Bell size={16} className="text-cosmic-halo" />
                            Signal Pulses
                        </h3>
                        <div className="space-y-3">
                            {/* Mock Alerts still helpful for demo */}
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm">
                                <p className="text-red-200 font-medium">Lost ID Card</p>
                                <p className="text-red-400 text-xs mt-1">Hostel Block A • Urgent</p>
                            </div>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
