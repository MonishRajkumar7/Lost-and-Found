import React from 'react';
import { Package, CheckCircle, MapPin, Award } from 'lucide-react';

const TrackingTimeline = ({ currentStatus, itemType }) => {
    const statuses = itemType === 'found'
        ? [
            { key: 'reported', label: 'Signal Launched', icon: MapPin },
            { key: 'at_helpdesk', label: 'Gravity Field Secured', icon: Package },
            { key: 'ready_for_pickup', label: 'Ready for Recovery', icon: CheckCircle },
            { key: 'claimed', label: 'Orbit Stabilized', icon: Award }
        ]
        : [
            { key: 'reported', label: 'Signal Launched', icon: MapPin },
            { key: 'at_helpdesk', label: 'Gravity Field Secured', icon: Package },
            { key: 'ready_for_pickup', label: 'Ready for Recovery', icon: CheckCircle },
            { key: 'claimed', label: 'Orbit Stabilized', icon: Award }
        ];

    const currentIndex = statuses.findIndex(s => s.key === currentStatus);

    return (
        <div className="py-6">
            <div className="flex items-center justify-between relative">
                {/* Progress Line */}
                <div className="absolute top-5 left-0 right-0 h-1 bg-white/10">
                    <div
                        className="h-full bg-gradient-to-r from-cosmic-stellar to-cosmic-pulse transition-all duration-500"
                        style={{ width: `${(currentIndex / (statuses.length - 1)) * 100}%` }}
                    />
                </div>

                {/* Status Points */}
                {statuses.map((status, index) => {
                    const Icon = status.icon;
                    const isActive = index <= currentIndex;
                    const isCurrent = index === currentIndex;

                    return (
                        <div key={status.key} className="flex flex-col items-center relative z-10" style={{ flex: 1 }}>
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isActive
                                    ? isCurrent
                                        ? 'bg-gradient-to-br from-cosmic-stellar to-cosmic-pulse shadow-lg shadow-cosmic-stellar/50 scale-110 animate-pulse-glow'
                                        : 'bg-cosmic-pulse'
                                    : 'bg-white/10'
                                    }`}
                            >
                                <Icon size={18} className={isActive ? 'text-white' : 'text-gray-500'} />
                            </div>
                            <p className={`text-xs mt-2 text-center max-w-[80px] ${isActive ? 'text-white font-medium' : 'text-gray-500'
                                }`}>
                                {status.label}
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default TrackingTimeline;
