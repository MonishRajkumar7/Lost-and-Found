import React, { useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Camera, MapPin, Tag, Upload } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import { useApp } from '../context/AppContext';

import { generateQRIdentity } from '../utils/identityGenerator';

const ReportPage = () => {
    const [searchParams] = useSearchParams();
    const type = searchParams.get('type') || 'lost';
    const navigate = useNavigate();
    const { reportItem } = useApp();

    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        title: '',
        category: 'General',
        zone: 'Library',
        color: '',
        image: null
    });

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev,
                    image: reader.result,
                    imageFile: file
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const [submitted, setSubmitted] = useState(false);
    const [submittedItem, setSubmittedItem] = useState(null);
    const [foundMatches, setFoundMatches] = useState([]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // --- QR IDENTITY GENERATION (SYSTEM PROMPT LOGIC) ---
        const item_id = `ITEM-${Date.now()}`;
        const case_id = `CASE-${Math.floor(1000 + Math.random() * 9000)}`;

        const identityOutput = generateQRIdentity({
            item_id,
            case_id,
            report_type: type,
            item_name: formData.title,
            category: formData.category,
            image_hash: "simulated_hash_" + Date.now(),
            uploaded_at: new Date().toISOString(),
            location: formData.zone
        });

        // console.log("QR Identity Output:", identityOutput); // Internal only - Hidden from userView
        // ----------------------------------------------------

        const itemData = { ...formData, type, ...identityOutput };
        const matches = await reportItem(itemData);

        setSubmittedItem(itemData);
        setFoundMatches(matches || []);
        setSubmitted(true);
    };

    if (submitted) {
        return (
            <div className="pt-24 pb-12 px-4 max-w-2xl mx-auto text-center">
                <GlassCard className="p-8 space-y-6">
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Camera className="text-emerald-400" size={40} />
                    </div>

                    {type === 'found' ? (
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold text-white">Thank you for helping! 🙌</h2>
                            <p className="text-gray-300">
                                Your signal has been received and is now in orbit.<br />
                                If the owner aligns with your item, we'll notify you for stabilization.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold text-white">Signal Launched Successfully</h2>
                            <p className="text-gray-300">
                                Your item is now orbiting in the Recovery Universe. If alignment occurs, you'll be notified instantly.<br />
                                Stay hopeful—the universe is searching! 🌌
                            </p>
                        </div>
                    )}

                    <button
                        onClick={() => {
                            if (submittedItem?.id) {
                                navigate(`/match?lostId=${submittedItem.id}`);
                            } else {
                                navigate('/match', { state: { matches: foundMatches, item: submittedItem } });
                            }
                        }}
                        className="mt-8 px-8 py-3 bg-cosmic-stellar hover:bg-cosmic-stellar/90 rounded-xl font-bold transition-all w-full btn-glow"
                    >
                        Check Orbital Alignment
                    </button>

                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-8 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-medium transition-all w-full"
                    >
                        Return to Dashboard
                    </button>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="pt-24 pb-12 px-4 max-w-2xl mx-auto">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold mb-2">
                    {type === 'lost' ? 'Report Lost Item' : 'Report Found Item'}
                </h1>
                <p className="text-gray-400">
                    {type === 'lost'
                        ? "Launch your signal into the Recovery Universe."
                        : "Help stabilize an orbit. Report what you found."}
                </p>
            </header>

            <GlassCard className="p-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Image Upload */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">Item Photo</label>
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-white/10 rounded-2xl h-40 flex flex-col items-center justify-center text-gray-500 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all cursor-pointer group overflow-hidden relative"
                        >
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                            />

                            {formData.image ? (
                                <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                                <>
                                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                        <Camera size={24} className="text-gray-400 group-hover:text-blue-400" />
                                    </div>
                                    <span className="text-sm">Tap to scan or select photo</span>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">What is it?</label>
                            <div className="relative">
                                <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                <input
                                    type="text"
                                    placeholder="e.g. Blue Wallet"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Category</label>
                            <div className="relative">
                                <select
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 appearance-none cursor-pointer"
                                >
                                    {['General', 'Electronics', 'Books', 'Personal', 'Clothing', 'ID/Card'].map(c => (
                                        <option key={c} value={c} className="bg-gray-900">{c}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Location</label>
                            <div className="relative">
                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                <select
                                    value={formData.zone}
                                    onChange={e => setFormData({ ...formData, zone: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-white focus:outline-none focus:border-blue-500/50 appearance-none cursor-pointer"
                                >
                                    {['Library', 'Canteen', 'Labs', 'Hostel', 'Sports', 'Parking'].map(z => (
                                        <option key={z} value={z} className="bg-gray-900">{z}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">Color / Brand</label>
                        <input
                            type="text"
                            placeholder="e.g. Black / Nike"
                            value={formData.color}
                            onChange={e => setFormData({ ...formData, color: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
                            required
                        />
                    </div>

                    <button type="submit" className="w-full bg-cosmic-stellar hover:bg-cosmic-stellar/90 text-white font-semibold py-4 rounded-xl transition-all btn-glow">
                        Launch Signal 🚀
                    </button>
                </form>
            </GlassCard>
        </div>
    );
};

export default ReportPage;
