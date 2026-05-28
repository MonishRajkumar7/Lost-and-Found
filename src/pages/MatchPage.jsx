import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Frown, Sparkles, RefreshCw } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import { useLocation, Link, useSearchParams } from 'react-router-dom';
import { checkQRAccess } from '../utils/accessControl';
import { useApp } from '../context/AppContext';
import TrackingTimeline from '../components/ui/TrackingTimeline';

const MatchPage = () => {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const { items, updateItemStatus } = useApp();

    // Get lost item either from URL param or location state
    const lostIdFromUrl = searchParams.get('lostId');
    const { item: itemFromState } = location.state || {};

    const [analyzing, setAnalyzing] = useState(true);
    const [processedMatches, setProcessedMatches] = useState([]);
    const [lostItem, setLostItem] = useState(null);
    const [otpData, setOtpData] = useState(null);
    const [pollingCount, setPollingCount] = useState(0);

    // Load lost item
    useEffect(() => {
        if (itemFromState) {
            setLostItem(itemFromState);
        } else if (lostIdFromUrl) {
            // Find item from stored items
            const foundItem = items.find(i => i.id === parseInt(lostIdFromUrl));
            if (foundItem) {
                setLostItem(foundItem);
            }
        }
    }, [lostIdFromUrl, itemFromState, items]);

    // Run matching engine
    useEffect(() => {
        if (!lostItem) return;

        const runMatching = async () => {
            setAnalyzing(true);

            try {
                // Import matching engine dynamically
                const { findMatches } = await import('../utils/matchingEngine');

                console.log('\n========== MATCHING ==========');
                console.log('Lost Item:', lostItem.title);
                console.log('Searching against', items.length, 'items');

                // Find matches
                const results = findMatches(lostItem, items);

                console.log('Found', results.length, 'matches');
                console.log('==============================\n');

                // Access control checks
                if (results.length > 0) {
                    results.forEach(m => {
                        const accessResult = checkQRAccess({
                            report_type: lostItem?.type || 'lost',
                            match_score: m.finalScore,
                            owner_id: 'user_123',
                            current_user_id: 'user_123',
                            qr_status: 'active'
                        });
                        console.log(`[Access] ${m.item.title}: ${m.finalScore}%`, accessResult);
                    });
                }

                setProcessedMatches(results);
                setAnalyzing(false);

            } catch (err) {
                console.error('Matching error:', err);
                setAnalyzing(false);
            }
        };

        // Initial run with delay
        const timer = setTimeout(runMatching, 2000);
        return () => clearTimeout(timer);

    }, [lostItem, items, pollingCount]);

    // Polling every 10 seconds if no matches
    useEffect(() => {
        if (!analyzing && processedMatches.length === 0) {
            const pollTimer = setInterval(() => {
                console.log('🔄 Polling for new matches...');
                setPollingCount(prev => prev + 1);
            }, 10000);

            return () => clearInterval(pollTimer);
        }
    }, [analyzing, processedMatches.length]);

    const handleClaim = async (matchItem, score) => {
        const reportType = lostItem?.type || 'lost';

        // Generate OTP for any match above 50% (lowered from 90%)
        if (score >= 50) {
            const otp = Math.floor(100000 + Math.random() * 900000);
            const caseId = matchItem.id || `CASE-${Date.now().toString().slice(-4)}`;

            try {
                const { generateQRIdentity } = await import('../utils/identityGenerator');
                const identity = generateQRIdentity({
                    item_id: matchItem.id,
                    case_id: caseId,
                    report_type: reportType,
                    item_name: matchItem.title,
                    category: matchItem.category || 'Claimed',
                    image_hash: "claim_hash_" + Date.now(),
                    uploaded_at: new Date().toISOString(),
                    location: matchItem.zone,
                    qr_status: 'active'
                });

                const { generateRealQR } = await import('../utils/qrGenerator');
                const qrOutput = await generateRealQR({
                    item_id: matchItem.id,
                    case_id: caseId,
                    qr_token: identity.qr_token,
                    qr_status: 'active',
                    public_base_url: 'https://antigravity.app'
                });

                if (qrOutput && qrOutput.qr_image) {
                    setOtpData({
                        otp,
                        caseId,
                        qrImage: qrOutput.qr_image,
                        verifyUrl: qrOutput.verify_url,
                        matchScore: Math.round(score)
                    });
                } else {
                    // Fallback: Show OTP even without QR
                    setOtpData({
                        otp,
                        caseId,
                        qrImage: null,
                        verifyUrl: null,
                        matchScore: Math.round(score)
                    });
                }
            } catch (err) {
                console.error('Security generation failed:', err);
                // Still show OTP even if QR generation fails
                setOtpData({
                    otp: Math.floor(100000 + Math.random() * 900000),
                    caseId,
                    qrImage: null,
                    verifyUrl: null,
                    matchScore: Math.round(score)
                });
            }
        } else {
            alert(`Match score too low (${Math.round(score)}%). Minimum 50% required for claim.`);
        }
    };

    if (!lostItem) {
        return (
            <div className="pt-24 pb-12 px-4 max-w-2xl mx-auto text-center">
                <GlassCard className="p-8">
                    <Frown className="mx-auto text-gray-400 mb-4" size={48} />
                    <h2 className="text-2xl font-bold">Item Not Found</h2>
                    <p className="text-gray-400 mt-2">Unable to load the lost item details.</p>
                    <Link to="/dashboard">
                        <button className="mt-6 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-semibold transition-colors">
                            Return to Dashboard
                        </button>
                    </Link>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="pt-24 pb-12 px-4 max-w-2xl mx-auto flex flex-col items-center">
            {analyzing ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center space-y-8 mt-20"
                >
                    <div className="relative w-40 h-40 mx-auto">
                        <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full animate-ping" />
                        <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Sparkles className="text-blue-400 animate-pulse" size={40} />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold animate-pulse">Aligning signals...</h2>
                    <p className="text-gray-400">Scanning orbital patterns, locations & temporal data</p>
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full space-y-6"
                >
                    {/* OTP MODAL */}
                    {otpData && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                            <GlassCard className="max-w-md w-full p-8 border-emerald-500/50 shadow-[0_0_50px_-10px_rgba(16,185,129,0.3)]">
                                <div className="text-center space-y-6">
                                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/20 mb-2">
                                        <Check className="text-emerald-400" size={40} />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white">Security Verified</h2>

                                    <div className="bg-black/30 p-6 rounded-2xl border border-white/10 space-y-2">
                                        <p className="text-gray-400 text-sm uppercase tracking-wider">One-Time Password</p>
                                        <p className="text-4xl font-mono font-bold text-emerald-400 tracking-widest">{otpData.otp}</p>
                                    </div>

                                    <div className="text-left space-y-2 text-gray-300 text-sm font-mono bg-white/5 p-4 rounded-lg">
                                        <p>OTP: {otpData.otp}</p>
                                        <p>Message: Show this OTP at the Anti-Gravity Help Desk to collect your item.</p>
                                        <p>Case ID: {otpData.caseId}</p>
                                    </div>

                                    {otpData.qrImage && (
                                        <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl">
                                            <img src={otpData.qrImage} alt="Secure QR" className="w-48 h-48" />
                                            <p className="text-black text-xs font-mono mt-2">Scan for Verification</p>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => setOtpData(null)}
                                        className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl font-semibold transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                            </GlassCard>
                        </div>
                    )}

                    {processedMatches && processedMatches.length > 0 ? (
                        <>
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 mb-4">
                                    <Check className="text-emerald-400" size={32} />
                                </div>
                                <h1 className="text-3xl font-bold">Orbit Aligned</h1>
                                <p className="text-cosmic-pulse font-medium mt-2">Found {processedMatches.length} Match(es)</p>
                            </div>

                            {processedMatches.map(({ item: matchItem, finalScore, imageScore, textScore, locationScore }) => (
                                <GlassCard key={matchItem.id} className={`border-cosmic-pulse/30 mb-4 ${finalScore >= 90 ? 'animate-pulse-glow' : 'shadow-[0_0_30px_-5px_rgba(16,185,129,0.2)]'}`}>
                                    <div className="flex gap-4">
                                        <div className="w-24 h-24 bg-gray-800 rounded-lg flex-shrink-0 overflow-hidden">
                                            {matchItem.image ? (
                                                <img src={matchItem.image} className="w-full h-full object-cover" alt="Match" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-white/5">No Img</div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <h3 className="text-xl font-bold">{matchItem.title}</h3>
                                                <div className="text-right">
                                                    <span className={`text-xl font-bold ${finalScore >= 90 ? 'text-cosmic-pulse' : 'text-cosmic-stellar'}`}>
                                                        {Math.round(finalScore)}%
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex gap-2 text-[10px] uppercase tracking-wide text-gray-500 mt-1 mb-2">
                                                <span title={`Image: ${Math.round(imageScore)}`}>Img: {Math.round(imageScore)}</span> •
                                                <span title={`Text: ${Math.round(textScore)}`}>Txt: {Math.round(textScore)}</span> •
                                                <span title={`Location: ${Math.round(locationScore)}`}>Loc: {Math.round(locationScore)}</span>
                                            </div>

                                            <p className="text-gray-400 text-sm mt-1">
                                                Reported in <span className="text-white font-medium">{matchItem.zone}</span>
                                            </p>

                                            {/* TRACKING TIMELINE */}
                                            <div className="mt-4 mb-3 border-t border-white/10 pt-4">
                                                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Orbital Status</p>
                                                <TrackingTimeline
                                                    currentStatus={matchItem.trackingStatus || 'reported'}
                                                    itemType={matchItem.type}
                                                />
                                            </div>

                                            <div className="mt-3 flex flex-col gap-2">
                                                {/* FINDER: Hand over button */}
                                                {matchItem.type === 'found' && matchItem.trackingStatus === 'reported' && (
                                                    <button
                                                        onClick={() => {
                                                            updateItemStatus(matchItem.id, 'at_helpdesk');
                                                            alert('✅ Item handed over to Help Desk!');
                                                        }}
                                                        className="px-4 py-2 bg-cosmic-stellar rounded-lg text-sm font-bold hover:bg-cosmic-stellar/80 transition-colors"
                                                    >
                                                        📦 Hand Over to Gravity Field
                                                    </button>
                                                )}

                                                {/* FINDER: At help desk status */}
                                                {matchItem.type === 'found' && matchItem.trackingStatus === 'at_helpdesk' && (
                                                    <div className="px-4 py-2 bg-cosmic-stellar/20 rounded-lg text-sm font-medium text-cosmic-stellar border border-cosmic-stellar/30 text-center">
                                                        📦 At Gravity Field - Awaiting Recovery
                                                    </div>
                                                )}

                                                {/* LOST PERSON: Claim button */}
                                                {(!matchItem.trackingStatus || matchItem.trackingStatus === 'reported' ||
                                                    (lostItem.type === 'lost' && matchItem.trackingStatus === 'at_helpdesk')) && (
                                                        <button
                                                            onClick={() => handleClaim(matchItem, finalScore)}
                                                            className="px-4 py-2 bg-cosmic-pulse rounded-lg text-sm font-bold hover:bg-cosmic-pulse/80 transition-colors"
                                                        >
                                                            {matchItem.trackingStatus === 'at_helpdesk' ? '✅ Complete Stabilization' : 'Stabilize Match'}
                                                        </button>
                                                    )}

                                                {/* CLAIMED status */}
                                                {matchItem.trackingStatus === 'claimed' && (
                                                    <div className="px-4 py-2 bg-cosmic-pulse/20 rounded-lg text-sm font-medium text-cosmic-pulse border border-cosmic-pulse/30 text-center">
                                                        🎉 Orbit Stabilized
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </GlassCard>
                            ))}
                        </>
                    ) : (
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-500/20 mb-4">
                                <RefreshCw className="text-gray-400 animate-spin" size={32} />
                            </div>
                            <h1 className="text-3xl font-bold">No Signal Yet</h1>
                            <p className="text-gray-400 font-medium mt-2">
                                We've logged your signal. Our orbital scanners will notify you instantly when alignment occurs.
                            </p>
                            <p className="text-gray-500 text-sm mt-4">
                                🔄 Auto-refreshing every 10 seconds...
                            </p>
                            <Link to="/dashboard">
                                <button className="mt-8 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-semibold transition-colors">
                                    Return to Dashboard
                                </button>
                            </Link>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    );
};

export default MatchPage;
