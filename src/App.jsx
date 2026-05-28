import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ReportPage from './pages/ReportPage';
import AdminDashboard from './pages/AdminDashboard';
import MatchPage from './pages/MatchPage';
import { AppProvider } from './context/AppContext';
import ParticleField from './components/ui/ParticleField';

import VerifyPage from './pages/VerifyPage';

function AppContent() {
    const location = useLocation();
    const showNav = location.pathname !== '/login' && location.pathname !== '/';

    return (
        <div className="min-h-screen text-gravity-text font-sans selection:bg-blue-500/30">
            {/* Global Background Elements */}
            <div className="fixed inset-0 bg-gradient-to-b from-cosmic-void via-cosmic-deep to-black -z-50" />
            <div className="fixed inset-0 cosmic-noise pointer-events-none z-0" />
            <ParticleField particleCount={25} />

            {showNav && <Navbar />}

            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/report" element={<ReportPage />} />
                <Route path="/match" element={<MatchPage />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/verify/:token" element={<VerifyPage />} />
            </Routes>
        </div>
    );
}

function App() {
    return (
        <AppProvider>
            <Router>
                <AppContent />
            </Router>
        </AppProvider>
    );
}

export default App;
