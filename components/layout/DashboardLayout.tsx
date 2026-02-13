'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import {
    LayoutDashboard,
    FileText,
    BarChart3,
    Settings,
    Menu,
    X,
    Globe,
    LogOut,
    User
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardLayoutProps {
    children: React.ReactNode;
}

const navigation = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-[#0AA3CF]">
            {/* Mobile sidebar backdrop */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <AnimatePresence>
                <motion.aside
                    initial={{ x: -280 }}
                    animate={{ x: sidebarOpen ? 0 : -280 }}
                    className="fixed inset-y-0 left-0 z-50 w-64 bg-[#052CA3] border-r border-blue-800 lg:translate-x-0 lg:static lg:z-0 shadow-xl"
                >
                    {/* Logo */}
                    <div className="flex items-center space-x-3 h-20 px-6 border-b border-blue-800/50 bg-black/10">
                        <Link href="/dashboard" className="flex items-center space-x-3 w-full">
                            <div className="relative w-10 h-10 flex-shrink-0 bg-white p-0.5 rounded-lg shadow-sm">
                                <Image
                                    src="/udsm-logo.png"
                                    alt="UDSM Logo"
                                    width={40}
                                    height={40}
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-white text-lg leading-tight">UDSM</span>
                                <span className="text-[10px] text-blue-200 uppercase tracking-wider font-medium">Analytics</span>
                            </div>
                        </Link>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden text-blue-200 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-4 py-6 space-y-1">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href;
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`
                                        flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                                        ${isActive
                                            ? 'bg-white/10 text-white shadow-sm border border-white/20'
                                            : 'text-blue-100 hover:bg-white/5 hover:text-white'
                                        }
                                    `}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User section */}
                    <div className="p-4 border-t border-blue-800/50 bg-black/10">
                        <div className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-white/5">
                            <div className="w-8 h-8 rounded-full bg-[#FFD900] flex items-center justify-center">
                                <User className="w-4 h-4 text-[#052CA3]" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-white">Admin User</p>
                                <p className="text-xs text-blue-200">admin@udsm.ac.tz</p>
                            </div>
                        </div>
                    </div>
                </motion.aside>
            </AnimatePresence>

            {/* Main content */}
            <div className="lg:pl-64">
                {/* Top bar */}
                <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between h-16 px-6">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-slate-600 hover:text-slate-900"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <div className="flex items-center space-x-4">
                            <div className="text-right">
                                <p className="text-sm font-semibold text-[#052CA3]">
                                    University of Dar es Salaam
                                </p>
                                <p className="text-xs text-slate-500">
                                    Research Analytics Dashboard
                                </p>
                            </div>
                            <div className="relative w-16 h-16 flex-shrink-0">
                                <Image
                                    src="/udsm-logo.png"
                                    alt="UDSM Logo"
                                    width={64}
                                    height={64}
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
