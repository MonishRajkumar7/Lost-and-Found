import React from 'react';
import { Shield, CheckCircle, XCircle, User } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';

const AdminDashboard = () => {
    const REQUESTS = [
        {
            id: 1,
            item_name: 'MacBook Air',
            category: 'Electronics',
            location: 'Library',
            case_id: 'CASE-4921',
            match_score: '100%',
            qr_status: 'active',
            handover_status: 'pending',
            user: 'Rahul S.',
            time: '10m ago'
        },
        {
            id: 2,
            item_name: 'Blue Wallet',
            category: 'Personal',
            location: 'Canteen',
            case_id: 'CASE-8823',
            match_score: '85%',
            qr_status: 'inactive',
            handover_status: 'pending',
            user: 'Anjali M.',
            time: '2h ago'
        },
    ];

    return (
        <div className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-blue-600/20 rounded-xl border border-blue-600/30">
                    <Shield size={32} className="text-blue-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold">Security Control</h1>
                    <p className="text-gray-400">Manage handovers and verify claims</p>
                </div>
            </div>

            {/* Admin QR Generator Section */}
            <div className="mb-12">
                <GlassCard className="p-8 border-blue-500/30">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                            <Shield className="text-blue-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">QR Activation Engine</h2>
                            <p className="text-gray-400">Upload item to generate standard secure QR identity</p>
                        </div>
                    </div>

                    <label className="block w-full cursor-pointer group">
                        <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center gap-4 group-hover:border-blue-500/50 group-hover:bg-blue-500/5 transition-all">
                            <div className="p-4 rounded-full bg-white/5 group-hover:scale-110 transition-transform">
                                <Shield size={32} className="text-gray-400 group-hover:text-blue-400" />
                            </div>
                            <span className="text-gray-400 font-medium">Click to Activate Item Identity</span>
                        </div>
                        <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                                if (e.target.files[0]) {
                                    // Trigger Admin Engine
                                    import('../utils/identityGenerator').then(({ generateQRIdentity }) => {
                                        import('../utils/qrGenerator').then(async ({ generateRealQR }) => {

                                            // 1. Generate Identity & Token
                                            const identityOutput = generateQRIdentity({
                                                item_id: `ADMIN - ITEM - ${Date.now()} `,
                                                case_id: `CASE - ${Math.floor(10000 + Math.random() * 90000)} `,
                                                report_type: 'found',
                                                item_name: 'Admin Uploaded Item',
                                                category: 'Security',
                                                image_hash: 'admin_hash_' + Date.now(),
                                                uploaded_at: new Date().toISOString(),
                                                location: 'Security Desk',
                                                isAdmin: true
                                            });

                                            // 2. Generate Real Scannable QR Image
                                            if (identityOutput.qr_status === 'active') {
                                                const qrEngineOutput = await generateRealQR({
                                                    item_id: `ADMIN - ITEM - ${Date.now()} `,
                                                    case_id: `CASE - ${Math.floor(10000 + Math.random() * 90000)} `,
                                                    qr_token: identityOutput.qr_token,
                                                    qr_status: identityOutput.qr_status,
                                                    public_base_url: 'https://antigravity.app'
                                                });

                                                // 3. Log Final Output (As requested by prompt)
                                                console.log("QR Generation Engine Output:", qrEngineOutput);

                                                // 4. Show Validated confirmation & Image
                                                if (qrEngineOutput && qrEngineOutput.qr_image) {
                                                    const win = window.open("", "QR Preview", "width=400,height=500");
                                                    win.document.write(`
    < body style = "background:#111; color:white; font-family:sans-serif; text-align:center; padding:20px;" >
                                                            <h2 style="color:#34d399">QR Active</h2>
                                                            <img src="${qrEngineOutput.qr_image}" style="border:10px solid white; border-radius:10px; margin:20px 0;" />
                                                            <p style="color:#9ca3af; font-family:monospace; font-size:12px;">${qrEngineOutput.verify_url}</p>
                                                        </body >
    `);
                                                }
                                            }
                                        });
                                    });
                                }
                            }}
                        />
                    </label>
                </GlassCard>
            </div>

            <div className="grid grid-cols-1 gap-8">
                <div className="space-y-6">
                    <h2 className="text-lg font-semibold">Security Records</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-gray-400 border-b border-white/10">
                                    <th className="p-4">Item Name</th>
                                    <th className="p-4">Category</th>
                                    <th className="p-4">Location</th>
                                    <th className="p-4">Case ID</th>
                                    <th className="p-4">Score</th>
                                    <th className="p-4">QR Status</th>
                                    <th className="p-4">Handover</th>
                                    <th className="p-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {REQUESTS.map((req) => (
                                    <tr key={req.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4 font-bold">{req.item_name}</td>
                                        <td className="p-4 text-gray-400">{req.category}</td>
                                        <td className="p-4 text-gray-400">{req.location}</td>
                                        <td className="p-4 font-mono text-xs">{req.case_id}</td>
                                        <td className="p-4">
                                            <span className={`px - 2 py - 1 rounded text - xs font - bold ${req.match_score === '100%' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'} `}>
                                                {req.match_score}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px - 2 py - 1 rounded text - xs font - bold ${req.qr_status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'} `}>
                                                {req.qr_status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-400">{req.handover_status}</td>
                                        <td className="p-4">
                                            <button className="text-blue-400 hover:underline text-sm">View</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>


                <div className="space-y-6">
                    <GlassCard>
                        <h3 className="font-semibold mb-4">Quick Stats</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400">Pending</span>
                                <span className="font-bold text-orange-400">12</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400">Resolved Today</span>
                                <span className="font-bold text-emerald-400">45</span>
                            </div>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
