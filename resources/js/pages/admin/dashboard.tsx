import React, { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import AdminLayout from '@/layouts/AdminLayout';
import { Users, FileText, TrendingUp, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
    const { auth } = usePage<SharedData>().props;

    // Redirect if not admin
    useEffect(() => {
        if (auth.user && auth.user.type !== 'admin') {
            window.location.href = '/patient/dashboard';
        }
    }, [auth.user]);

    const stats = [
        { icon: Users, label: 'Total Users', value: '1,234', change: '+12% from last month', color: 'bg-blue-100 text-blue-600' },
        { icon: FileText, label: 'Total Consultations', value: '567', change: '+8% from last month', color: 'bg-green-100 text-green-600' },
        { icon: TrendingUp, label: 'Revenue', value: '₱45,600', change: '+15% from last month', color: 'bg-yellow-100 text-yellow-600' },
        { icon: AlertCircle, label: 'Pending Issues', value: '12', change: '3 resolved today', color: 'bg-red-100 text-red-600' },
    ];

    const recentActivities = [
        { id: 1, user: 'Maria Santos', action: 'New consultation', time: '2 hours ago' },
        { id: 2, user: 'Juan Dela Cruz', action: 'Account verified', time: '4 hours ago' },
        { id: 3, user: 'Ana Garcia', action: 'Profile updated', time: '6 hours ago' },
        { id: 4, user: 'Carlos Reyes', action: 'New user registered', time: '8 hours ago' },
    ];

    return (
        <AdminLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#1a2e14] mb-2">Dashboard</h1>
                    <p className="text-[#556b4a]">Welcome back, {auth.user?.first_name}! Here's what's happening with your platform.</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {stats.map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <div
                                key={stat.label}
                                className="bg-white rounded-xl p-6 border border-[#347928]/10 hover:border-[#347928]/30 transition-all"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`p-3 rounded-lg ${stat.color}`}>
                                        <Icon size={24} />
                                    </div>
                                </div>
                                <h3 className="text-[#556b4a] text-sm font-medium mb-1">{stat.label}</h3>
                                <p className="text-2xl font-bold text-[#1a2e14] mb-2">{stat.value}</p>
                                <p className="text-xs text-[#347928]">{stat.change}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl border border-[#347928]/10 overflow-hidden">
                    <div className="p-6 border-b border-[#347928]/10">
                        <h2 className="text-xl font-bold text-[#1a2e14]">Recent Activity</h2>
                    </div>
                    <div className="divide-y divide-[#347928]/10">
                        {recentActivities.map((activity) => (
                            <div
                                key={activity.id}
                                className="p-6 flex items-center justify-between hover:bg-[#FFFBE6] transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-[#C0EBA6] flex items-center justify-center font-bold text-[#347928]">
                                        {activity.user[0]}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-[#1a2e14]">{activity.user}</p>
                                        <p className="text-sm text-[#556b4a]">{activity.action}</p>
                                    </div>
                                </div>
                                <p className="text-sm text-[#556b4a]">{activity.time}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-gradient-to-br from-[#347928] to-[#235119] rounded-xl p-6 text-white">
                        <h3 className="font-bold text-lg mb-2">Consultation Metrics</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm opacity-80">Average Rating</span>
                                <span className="text-2xl font-bold">4.8/5</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm opacity-80">Completion Rate</span>
                                <span className="text-2xl font-bold">96%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm opacity-80">Avg Duration</span>
                                <span className="text-2xl font-bold">15 min</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-[#FCCD2A] to-[#c9a200] rounded-xl p-6 text-[#1a2e14]">
                        <h3 className="font-bold text-lg mb-2">Platform Health</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm opacity-70">System Uptime</span>
                                <span className="text-2xl font-bold">99.9%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm opacity-70">Active Users</span>
                                <span className="text-2xl font-bold">342</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm opacity-70">API Status</span>
                                <span className="text-2xl font-bold">✓ Online</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
