import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { LayoutDashboard, Users, LogOut, Menu, X } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { auth } = usePage<SharedData>().props;
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const menuItems = [
        { label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
        { label: 'Account List', icon: Users, href: '/admin/accounts' },
    ];

    return (
        <div className="flex h-screen bg-[#FFFBE6]">
            {/* Sidebar */}
            <aside
                className={`fixed left-0 top-0 bottom-0 z-40 w-64 bg-[#347928] text-white transition-transform duration-300 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } md:translate-x-0 md:relative`}
            >
                {/* Header */}
                <div className="p-5 border-b border-[#235119]">
                    <Link href="/admin/dashboard" className="flex items-center gap-2 no-underline">
                        <div className="w-10 h-10 bg-[#FCCD2A] rounded-lg flex items-center justify-center text-xl font-bold text-[#347928]">
                            👨‍💼
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-sm text-white">eAlaga Admin</span>
                            <span className="text-xs text-[#C0EBA6]">Management</span>
                        </div>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="py-6 px-3">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = window.location.pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all no-underline ${
                                    isActive
                                        ? 'bg-[#FCCD2A] text-[#1a2e14] font-semibold'
                                        : 'text-white hover:bg-[#235119]'
                                }`}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Section */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#235119]">
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#235119]">
                        <div className="w-8 h-8 rounded-full bg-[#C0EBA6] flex items-center justify-center font-bold text-[#347928] text-sm">
                            {auth.user?.first_name?.[0] || 'A'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                                {auth.user?.first_name} {auth.user?.last_name}
                            </p>
                            <p className="text-xs text-[#C0EBA6] truncate">{auth.user?.email}</p>
                        </div>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-white hover:bg-[#235119] transition-colors no-underline text-sm font-medium"
                    >
                        <LogOut size={18} />
                        Logout
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Bar */}
                <header className="bg-white border-b border-[#347928]/10 px-6 py-4 flex items-center justify-between md:hidden">
                    <h1 className="font-bold text-[#1a2e14]">eAlaga Admin</h1>
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 hover:bg-[#FFFBE6] rounded-lg transition-colors"
                    >
                        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-auto">
                    <div className="p-6 md:p-8">
                        {children}
                    </div>
                </main>
            </div>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    );
}
