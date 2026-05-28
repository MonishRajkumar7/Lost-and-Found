import React, { createContext, useContext, useState, useEffect } from 'react';
import { findMatches } from '../utils/matchingEngine';

const AppContext = createContext();

// Initial Mock Data
// Initial Mock Data - Cleared for User Testing
const INITIAL_ITEMS = [];

const INITIAL_USER = {
    name: 'Monish Kumar',
    role: 'user', // user | admin
    trustScore: 85,
    level: 'Trusted', // New | Trusted | Guardian
    recoveries: 4
};

export function AppProvider({ children }) {
    // Load from LocalStorage if available
    const [items, setItems] = useState(() => {
        const saved = localStorage.getItem('gravity_items');
        return saved ? JSON.parse(saved) : INITIAL_ITEMS;
    });

    const [user, setUser] = useState(INITIAL_USER);
    const [notifications, setNotifications] = useState([]);

    // Persist Items
    useEffect(() => {
        localStorage.setItem('gravity_items', JSON.stringify(items));
    }, [items]);

    // Calculate Trust Level based on score
    useEffect(() => {
        let newLevel = 'New';
        if (user.trustScore >= 50) newLevel = 'Trusted';
        if (user.trustScore >= 90) newLevel = 'Guardian';

        if (newLevel !== user.level) {
            setUser(prev => ({ ...prev, level: newLevel }));
        }
    }, [user.trustScore]);

    const reportItem = async (newItem) => {
        let imageFeatures = null;

        // Extract image features if image exists
        if (newItem.image) {
            try {
                const { extractImageFeatures } = await import('../utils/imageFeatures');
                imageFeatures = await extractImageFeatures(newItem.image);
                console.log('Extracted features:', imageFeatures);
            } catch (error) {
                console.error('Feature extraction failed:', error);
            }
        }

        const itemWithId = {
            ...newItem,
            id: Date.now(),
            status: 'open',
            trackingStatus: 'reported', // reported → at_helpdesk → ready_for_pickup → claimed
            date: new Date().toISOString(),
            imageFeatures
        };

        setItems(prev => [itemWithId, ...prev]);

        // Run Match against CURRENT Items
        const matches = findMatches(itemWithId, items);
        return matches;
    };

    const updateItemStatus = (itemId, newTrackingStatus) => {
        setItems(prev => prev.map(item =>
            item.id === itemId ? { ...item, trackingStatus: newTrackingStatus } : item
        ));

        // Add notification
        const item = items.find(i => i.id === itemId);
        if (item) {
            const statusMessages = {
                'at_helpdesk': `📦 ${item.title} has been handed over to Help Desk`,
                'ready_for_pickup': `✅ ${item.title} is ready for pickup at Help Desk`,
                'claimed': `🎉 ${item.title} has been claimed successfully`
            };

            if (statusMessages[newTrackingStatus]) {
                setNotifications(prev => [...prev, {
                    id: Date.now(),
                    message: statusMessages[newTrackingStatus],
                    timestamp: new Date().toISOString()
                }]);
            }
        }
    };

    const resolveItem = (itemId) => {
        setItems(prev => prev.map(item =>
            item.id === itemId ? { ...item, status: 'resolved' } : item
        ));

        // Increase Trust Score
        setUser(prev => ({
            ...prev,
            trustScore: Math.min(100, prev.trustScore + 5),
            recoveries: prev.recoveries + 1
        }));
    };

    const getZoneStats = () => {
        const stats = {};
        items.forEach(item => {
            if (item.status === 'open') {
                stats[item.zone] = (stats[item.zone] || 0) + 1;
            }
        });
        return stats;
    };

    return (
        <AppContext.Provider value={{
            items,
            user,
            reportItem,
            resolveItem,
            updateItemStatus,
            getZoneStats,
            notifications
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    return useContext(AppContext);
}
