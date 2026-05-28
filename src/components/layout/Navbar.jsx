import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, PlusCircle, Shield, User } from 'lucide-react';

const NavItem = ({ to, icon: Icon, label, active }) => (
    <Link to={to} className="relative group px-4 py-2 flex items-center gap-2 text-sm font-medium transition-all text-gray-400 hover:text-white hover-lift">
        {active && (
            <motion.div
                layoutId="nav-pill"
                className="absolute inset-0 bg-cosmic-stellar/20 rounded-full border border-cosmic-stellar/30"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
        )}
        <span className={`relative z-10 flex items-center gap-2 ${active ? 'text-cosmic-stellar' : ''}`}>
            <Icon size={18} />
            <span>{label}</span>
        </span>
    </Link>
);

const Navbar = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Home', icon: Home },
        { path: '/report', label: 'Report', icon: PlusCircle },
        { path: '/dashboard', label: 'Dashboard', icon: Search },
        { path: '/admin', label: 'Admin', icon: Shield },
    ];

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="fixed top-0 left-0 right-0 z-50 flex justify-center py-6 px-4"
        >
            <div className="glass-panel rounded-full px-2 py-2 flex items-center gap-1">
                {navItems.map((item) => (
                    <NavItem
                        key={item.path}
                        to={item.path}
                        icon={item.icon}
                        label={item.label}
                        active={location.pathname === item.path}
                    />
                ))}

                <div className="w-px h-6 bg-white/10 mx-2" />

                <Link to="/login" className="px-4 py-2 flex items-center gap-2 text-sm font-medium text-gravity-orb hover:text-blue-400 transition-colors">
                    <User size={18} />
                    Login
                </Link>
            </div>
        </motion.nav>
    );
};

export default Navbar;
