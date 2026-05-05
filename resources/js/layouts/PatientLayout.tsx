import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { LayoutDashboard, MessageCircle, Calendar, Activity, BookOpen, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { type SharedData } from '@/types';

export default function PatientLayout({ children }: { children: React.ReactNode }) {
    const { auth } = usePage<SharedData>().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);

    const navItems = [
        { label: 'Dashboard', href: route('patient.dashboard'), icon: LayoutDashboard, id: 'dashboard' },
        { label: 'Consultations', href: route('patient.consultation'), icon: MessageCircle, id: 'consultation' },
        { label: 'Appointments', href: route('patient.appointments'), icon: Calendar, id: 'appointments' },
        { label: 'Symptom Checker', href: route('patient.symptom-checker'), icon: Activity, id: 'symptom-checker' },
        { label: 'Health Info', href: route('patient.health-information'), icon: BookOpen, id: 'health-info' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 pb-24 md:pb-0">
            {/* Top Bar */}
            <nav className="fixed top-0 left-0 right-0 z-40 bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <div className="text-2xl font-bold text-indigo-600">E-Alaga</div>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex gap-1">
                            {navItems.map((item) => (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    className="px-4 py-2 text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg font-medium transition"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>

                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-indigo-600 font-medium transition"
                            >
                                <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                    {auth.user.first_name.charAt(0)}{auth.user.last_name.charAt(0)}
                                </div>
                                <span className="hidden md:inline">{auth.user.first_name}</span>
                            </button>

                            {/* Profile Menu */}
                            {profileMenuOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg p-2">
                                    <Link
                                        method="post"
                                        href={route('logout')}
                                        className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition w-full"
                                    >
                                        <LogOut size={18} />
                                        Log Out
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="pt-16">
                {children}
            </main>

            {/* Mobile Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-gray-200 shadow-lg">
                <div className="flex justify-around items-center h-20">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                className="flex flex-col items-center justify-center w-full h-20 text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 transition"
                            >
                                <Icon size={24} />
                                <span className="text-xs font-semibold mt-1">{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
