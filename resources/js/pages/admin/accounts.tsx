import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import AdminLayout from '@/layouts/AdminLayout';
import { Search, Filter, MoreVertical, Mail, Phone, User, Shield } from 'lucide-react';

interface User {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    type: 'admin' | 'patient' | 'doctor';
    email_verified_at?: string;
    created_at: string;
}

export default function AdminAccounts() {
    const { auth } = usePage<SharedData>().props;
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'admin' | 'patient' | 'doctor'>('all');
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    // Redirect if not admin
    useEffect(() => {
        if (auth.user && auth.user.type !== 'admin') {
            window.location.href = '/patient/dashboard';
        }
    }, [auth.user]);

    // Fetch users
    useEffect(() => {
        fetch('/api/users')
            .then((res) => res.json())
            .then((data) => {
                setUsers(data || []);
                setLoading(false);
            })
            .catch(() => {
                setLoading(false);
            });
    }, []);

    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            user.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterType === 'all' || user.type === filterType;
        return matchesSearch && matchesFilter;
    });

    const typeColors = {
        admin: 'bg-red-100 text-red-700',
        doctor: 'bg-blue-100 text-blue-700',
        patient: 'bg-green-100 text-green-700',
    };

    const getTypeLabel = (type: string) => {
        return type.charAt(0).toUpperCase() + type.slice(1);
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1a2e14] mb-2">Account List</h1>
                        <p className="text-[#556b4a]">Manage all users on the eAlaga platform</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-3 text-[#556b4a]" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#347928]/20 focus:border-[#347928] focus:ring-2 focus:ring-[#347928]/20 outline-none"
                        />
                    </div>

                    {/* Filter */}
                    <div className="flex gap-2">
                        <Filter className="text-[#556b4a]" size={20} />
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value as any)}
                            className="px-4 py-2 rounded-lg border border-[#347928]/20 focus:border-[#347928] focus:ring-2 focus:ring-[#347928]/20 outline-none"
                        >
                            <option value="all">All Types</option>
                            <option value="admin">Admin</option>
                            <option value="doctor">Doctor</option>
                            <option value="patient">Patient</option>
                        </select>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-xl border border-[#347928]/10 overflow-hidden">
                    <div className="p-6 border-b border-[#347928]/10 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-[#1a2e14]">
                            Users {filteredUsers.length > 0 && `(${filteredUsers.length})`}
                        </h2>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center">
                            <p className="text-[#556b4a]">Loading users...</p>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="p-12 text-center">
                            <User size={40} className="mx-auto text-[#556b4a] mb-3 opacity-50" />
                            <p className="text-[#556b4a]">No users found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-[#347928]/10 bg-[#FFFBE6]">
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1a2e14]">
                                            Name
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1a2e14]">
                                            Email
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1a2e14]">
                                            Type
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1a2e14]">
                                            Status
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1a2e14]">
                                            Joined
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1a2e14]">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr
                                            key={user.id}
                                            className="border-b border-[#347928]/10 hover:bg-[#FFFBE6] transition-colors"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-[#C0EBA6] flex items-center justify-center font-bold text-[#347928]">
                                                        {user.first_name[0]}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-[#1a2e14]">
                                                            {user.first_name} {user.last_name}
                                                        </p>
                                                        <p className="text-xs text-[#556b4a]">ID: {user.id}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Mail size={16} className="text-[#556b4a]" />
                                                    <span className="text-sm text-[#556b4a]">{user.email}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 ${
                                                        typeColors[user.type]
                                                    }`}
                                                >
                                                    {user.type === 'admin' && <Shield size={12} />}
                                                    {getTypeLabel(user.type)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {user.email_verified_at ? (
                                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                                        ✓ Verified
                                                    </span>
                                                ) : (
                                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                                                        ⏳ Pending
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-[#556b4a]">
                                                {new Date(user.created_at).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-6 py-4">
                                                <button className="p-2 hover:bg-[#FFFBE6] rounded-lg transition-colors">
                                                    <MoreVertical size={18} className="text-[#556b4a]" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
