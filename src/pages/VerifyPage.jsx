import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, ShieldCheck } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';

const VerifyPage = () => {
    const { token } = useParams();
    const [verifying, setVerifying] = useState(true);

    // Mock Item Data for Verification Demo
    // In real app, we would fetchByToken(token)
    const mockItem = {
        item_name: "MacBook Air M2",
        category: "Electronics",
        location: "Library Reading Room",
        image: null, // Placeholder
        case_id: "CASE-4921",
        status: "Secure Storage"
    };

    useEffect(() => {
        // Simulate API check
        const timer = setTimeout(() => {
            setVerifying(false);
        }, 1500);
        return () => clearTimeout(timer);
    }, [token]);

    return (
        <div className="min-h-screen pt-20 pb-12 px-4 flex items-center justify-center">
            <GlassCard className="max-w-md w-full p-8 border-emerald-500/30 text-center">
                {verifying ? (
                    <div className="space-y-4">
                        <div className="animate-spin w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto"></div>
                        <p className="text-gray-400">Verifying Identity Token...</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
                            <ShieldCheck className="text-emerald-400" size={40} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-white">Identity Verified</h1>
                            <p className="text-gray-400 text-sm mt-1">This item is registered in the Anti-Gravity System</p>
                        </div>

                        <div className="bg-white/5 rounded-xl p-6 text-left space-y-3">
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Item Name</label>
                                <p className="font-semibold text-lg">{mockItem.item_name}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-500 uppercase tracking-wider">Category</label>
                                    <p className="text-gray-300">{mockItem.category}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 uppercase tracking-wider">Status</label>
                                    <p className="text-emerald-400 font-bold">{mockItem.status}</p>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Location Found</label>
                                <p className="text-gray-300">{mockItem.location}</p>
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Case ID</label>
                                <p className="font-mono text-xs text-gray-400 bg-black/20 p-2 rounded">{mockItem.case_id}</p>
                            </div>
                        </div>

                        <Link to="/" className="block">
                            <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl font-semibold transition-colors">
                                Return to Home
                            </button>
                        </Link>
                    </div>
                )}
            </GlassCard>
        </div>
    );
};

export default VerifyPage;
