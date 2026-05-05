/**
 * eAlaga – Online Consultation Page
 * File: resources/js/pages/patient/consultation.tsx
 *
 * Routes used:
 *   route('patient.dashboard')
 *   route('patient.consultation')       ← current page
 *   route('patient.appointments')
 *   route('patient.symptom-checker')
 *   route('patient.health-information')
 *   route('logout')  → POST via router.post()
 *
 * Props injected by Laravel controller via Inertia::render()
 */

import { useState, useEffect, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, MessageSquare, CalendarDays, Activity,
    BookOpen, LogOut, Bell, ChevronRight, Clock, Star,
    Stethoscope, User, ArrowRight, ChevronDown, X,
    Video, MessageCircle, Search, Filter, CheckCircle2,
    CreditCard, Wallet, Smartphone, AlertTriangle,
    ChevronLeft, Send, Paperclip, PhoneCall, PhoneOff,
    Mic, MicOff, VideoOff, Maximize2, MoreVertical,
    ShieldCheck, Info, XCircle, ArrowLeft,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface PatientBio {
    age: number;
    gender: string;
    medical_history: string[];
}

interface DoctorBio {
    specialty: string;
    experience: number;
    license_no: string;
    fee: number;
    set_schedule?: string;
}

interface AuthUser {
    id: number;
    first_name: string;
    last_name: string;
    middle_name?: string;
    email: string;
    phone?: string;
    type: 'patient' | 'doctor' | 'admin';
    bio?: PatientBio;
    created_at: string;
}

interface Doctor {
    id: number;
    first_name: string;
    last_name: string;
    bio: DoctorBio;
    is_online: boolean;
    rating: number;
    total_reviews: number;
}

interface Appointment {
    id: number;
    doctor: Doctor;
    schedule_datetime: string;
    status: 'pending' | 'approved' | 'completed' | 'cancelled';
    consultation_type: 'chat' | 'video';
    payment_status: 'unpaid' | 'paid';
    amount: { fee: number; currency: string };
    consultation_notes?: string;
}

interface PageProps {
    auth: { user: AuthUser };
    availableDoctors: Doctor[];
    activeConsultation?: Appointment | null;
    notifications: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Nav
// ─────────────────────────────────────────────────────────────────────────────

type TabId = 'dashboard' | 'consultations' | 'appointments' | 'symptom-checker' | 'health-info';

const NAV: Array<{ id: TabId; label: string; mobileLabel: string; icon: React.ReactNode; route: string }> = [
    { id: 'dashboard',       label: 'Dashboard',       mobileLabel: 'Home',     icon: <LayoutDashboard className="w-[18px] h-[18px]" />, route: 'patient.dashboard' },
    { id: 'consultations',   label: 'Consultations',   mobileLabel: 'Consult',  icon: <MessageSquare   className="w-[18px] h-[18px]" />, route: 'patient.consultation' },
    { id: 'appointments',    label: 'Appointments',    mobileLabel: 'Schedule', icon: <CalendarDays    className="w-[18px] h-[18px]" />, route: 'patient.appointments' },
    { id: 'symptom-checker', label: 'Symptom Checker', mobileLabel: 'Symptoms', icon: <Activity        className="w-[18px] h-[18px]" />, route: 'patient.symptom-checker' },
    { id: 'health-info',     label: 'Health Info',     mobileLabel: 'Health',   icon: <BookOpen        className="w-[18px] h-[18px]" />, route: 'patient.health-information' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Mock doctors for UI demonstration
// ─────────────────────────────────────────────────────────────────────────────

const MOCK_DOCTORS: Doctor[] = [
    { id: 1, first_name: 'Maria',   last_name: 'Santos',    bio: { specialty: 'General Practitioner', experience: 8,  license_no: 'PRC-2016-001', fee: 299, set_schedule: 'Mon-Fri 8AM-5PM' }, is_online: true,  rating: 4.9, total_reviews: 214 },
    { id: 2, first_name: 'Jose',    last_name: 'Reyes',     bio: { specialty: 'Pediatrician',         experience: 12, license_no: 'PRC-2012-002', fee: 399, set_schedule: 'Tue-Sat 9AM-4PM' }, is_online: true,  rating: 4.8, total_reviews: 187 },
    { id: 3, first_name: 'Ana',     last_name: 'Cruz',      bio: { specialty: 'Dermatologist',        experience: 6,  license_no: 'PRC-2018-003', fee: 450, set_schedule: 'Mon-Wed 10AM-6PM'}, is_online: false, rating: 4.7, total_reviews: 98  },
    { id: 4, first_name: 'Ricardo', last_name: 'Dela Cruz', bio: { specialty: 'Cardiologist',         experience: 15, license_no: 'PRC-2009-004', fee: 599, set_schedule: 'Mon-Fri 9AM-3PM' }, is_online: true,  rating: 4.9, total_reviews: 302 },
    { id: 5, first_name: 'Elena',   last_name: 'Villanueva',bio: { specialty: 'Neurologist',          experience: 10, license_no: 'PRC-2014-005', fee: 550, set_schedule: 'Wed-Sat 8AM-4PM' }, is_online: false, rating: 4.6, total_reviews: 143 },
    { id: 6, first_name: 'Miguel',  last_name: 'Bautista',  bio: { specialty: 'General Practitioner', experience: 4,  license_no: 'PRC-2020-006', fee: 249, set_schedule: 'Mon-Sun 6AM-2PM' }, is_online: true,  rating: 4.5, total_reviews: 61  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Loading / Splash screen
// ─────────────────────────────────────────────────────────────────────────────

function LoadingScreen({ message = 'Loading consultations…' }: { message?: string }) {
    return (
        <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#FFFBE6]"
            aria-label="Loading">
            <div className="relative">
                <div className="absolute inset-0 rounded-full"
                    style={{ background: 'rgba(192,235,166,0.35)', animation: 'ealaga-ring 2s ease-in-out infinite', width: '128px', height: '128px', top: '-22px', left: '-22px' }} />
                <div className="w-[84px] h-[84px] rounded-[22px] bg-[#347928] flex items-center justify-center relative overflow-hidden shadow-[0_12px_40px_rgba(52,121,40,0.35)]">
                    <div className="absolute inset-0 opacity-20"
                        style={{ background: 'conic-gradient(from 0deg, transparent 0%, rgba(255,251,230,0.8) 50%, transparent 100%)', animation: 'ealaga-sweep 2.4s linear infinite' }} />
                    <Stethoscope className="w-10 h-10 text-white relative z-10" />
                </div>
            </div>
            <div className="mt-8 text-center" style={{ animation: 'ealaga-up 0.6s ease both' }}>
                <p className="font-['Playfair_Display'] font-black text-[#347928] text-[1.6rem] leading-tight tracking-tight">
                    eAlaga
                </p>
                <p className="text-[0.58rem] text-[#556b4a] font-medium uppercase tracking-[0.14em] mt-0.5">
                    Affordable Healthcare Anytime, Anywhere
                </p>
            </div>
            <div className="mt-7 flex flex-col items-center gap-2.5" style={{ animation: 'ealaga-up 0.6s 0.15s ease both' }}>
                <div className="flex gap-1.5">
                    {[0, 1, 2].map(i => (
                        <span key={i} className="w-2 h-2 rounded-full bg-[#347928]"
                            style={{ animation: `ealaga-dot 1.4s ease-in-out infinite`, animationDelay: `${i * 0.18}s` }} />
                    ))}
                </div>
                <p className="text-[#556b4a] text-sm font-medium">{message}</p>
            </div>
        </div>
    );
}

function SectionLoader({ message = 'Loading…' }: { message?: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-24 gap-5">
            <div className="w-14 h-14 rounded-2xl bg-[#347928] flex items-center justify-center shadow-[0_6px_20px_rgba(52,121,40,0.28)]">
                <Stethoscope className="w-7 h-7 text-white" />
            </div>
            <div className="flex gap-1.5">
                {[0, 1, 2].map(i => (
                    <span key={i} className="w-2 h-2 rounded-full bg-[#347928]"
                        style={{ animation: 'ealaga-dot 1.4s ease-in-out infinite', animationDelay: `${i * 0.18}s` }} />
                ))}
            </div>
            <p className="text-[#556b4a] text-sm font-medium">{message}</p>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function SectionLabel({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
    return (
        <div className={`inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.12em] mb-1
            ${light ? 'text-[#C0EBA6]' : 'text-[#347928]'}`}>
            <span className="w-4 h-0.5 rounded-full bg-[#FCCD2A]" />
            {children}
        </div>
    );
}

function DoctorAvatar({ doctor, size = 'md' }: { doctor: Doctor; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
    const sz = { sm: 'w-8 h-8 text-base', md: 'w-10 h-10 text-lg', lg: 'w-14 h-14 text-2xl', xl: 'w-20 h-20 text-4xl' }[size];
    const dot = { sm: 'w-2.5 h-2.5', md: 'w-3 h-3', lg: 'w-3.5 h-3.5', xl: 'w-4 h-4' }[size];
    return (
        <div className={`${sz} rounded-full flex items-center justify-center flex-shrink-0 relative`}
            style={{ background: 'linear-gradient(135deg,#C0EBA6,#347928)' }}>
            <span>👨‍⚕️</span>
            {doctor.is_online && (
                <span className={`absolute bottom-0 right-0 ${dot} rounded-full bg-emerald-500 border-2 border-white`} />
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Profile dropdown (shared with dashboard)
// ─────────────────────────────────────────────────────────────────────────────

function ProfileMenu({ user }: { user: AuthUser }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const h = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, []);

    return (
        <div ref={ref} className="relative">
            <button onClick={() => setOpen(o => !o)}
                className="flex items-center gap-2.5 bg-white border-[1.5px] border-[#347928]/12 rounded-xl
                    px-3 py-1.5 hover:border-[#C0EBA6] transition-colors
                    shadow-[0_2px_8px_rgba(52,121,40,0.06)] focus:outline-none">
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg,#C0EBA6,#347928)' }}>
                    <User className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="hidden sm:flex flex-col leading-tight text-left">
                    <span className="text-xs font-bold text-[#1a2e14]">{user.first_name} {user.last_name}</span>
                    <span className="text-[0.58rem] text-[#556b4a] capitalize">{user.type}</span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-[#556b4a] transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-white/98 backdrop-blur-lg
                    border-[1.5px] border-[#347928]/10 rounded-2xl z-50 overflow-hidden
                    shadow-[0_20px_60px_rgba(52,121,40,0.16),0_4px_16px_rgba(0,0,0,0.06)]">
                    <div className="bg-[#347928] px-4 py-3.5 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-bold truncate">
                                {user.first_name} {user.middle_name ? user.middle_name[0] + '. ' : ''}{user.last_name}
                            </p>
                            <p className="text-white/55 text-[0.65rem] truncate">{user.email}</p>
                        </div>
                    </div>
                    <div className="p-1.5">
                        <Link href="#" onClick={() => setOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#FFFBE6]
                                text-sm text-[#1a2e14] font-medium transition-colors no-underline">
                            <User className="w-4 h-4 text-[#347928]" /> My Profile
                        </Link>
                        <Link href="#" onClick={() => setOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#FFFBE6]
                                text-sm text-[#1a2e14] font-medium transition-colors no-underline">
                            <Bell className="w-4 h-4 text-[#347928]" /> Notifications
                        </Link>
                        <div className="h-px bg-[#347928]/08 my-1" />
                        <button
                            onClick={() => { setOpen(false); router.post(route('logout')); }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                                hover:bg-red-50 text-sm text-red-600 font-medium transition-colors text-left">
                            <LogOut className="w-4 h-4" /> Log Out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function NotifBell({ count = 0 }: { count?: number }) {
    return (
        <button className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-white
            border-[1.5px] border-[#347928]/12 hover:border-[#C0EBA6] transition-colors
            shadow-[0_2px_8px_rgba(52,121,40,0.06)]" aria-label="Notifications">
            <Bell className="w-4 h-4 text-[#347928]" />
            {count > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500
                    text-white text-[0.52rem] font-extrabold flex items-center justify-center">
                    {count > 9 ? '9+' : count}
                </span>
            )}
        </button>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Steps indicator
// ─────────────────────────────────────────────────────────────────────────────

const STEPS = ['Choose Doctor', 'Select Mode', 'Payment', 'Consultation'];

function StepsIndicator({ current }: { current: number }) {
    return (
        <div className="flex items-center gap-0">
            {STEPS.map((label, i) => {
                const done = i < current;
                const active = i === current;
                return (
                    <div key={label} className="flex items-center">
                        <div className="flex flex-col items-center gap-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300
                                ${done  ? 'bg-[#347928] text-white shadow-[0_3px_10px_rgba(52,121,40,0.30)]'
                                : active? 'bg-[#FCCD2A] text-[#1a2e14] shadow-[0_3px_10px_rgba(252,205,42,0.35)] scale-110'
                                        : 'bg-white border-2 border-[#347928]/20 text-[#556b4a]'}`}>
                                {done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                            </div>
                            <span className={`text-[0.58rem] font-bold uppercase tracking-wide whitespace-nowrap hidden sm:block
                                ${active ? 'text-[#347928]' : done ? 'text-[#347928]/70' : 'text-[#556b4a]/50'}`}>
                                {label}
                            </span>
                        </div>
                        {i < STEPS.length - 1 && (
                            <div className={`h-[2px] w-8 sm:w-14 mx-1 rounded-full transition-all duration-500
                                ${done ? 'bg-[#347928]' : 'bg-[#347928]/15'}`} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 1 – Doctor list
// ─────────────────────────────────────────────────────────────────────────────

const SPECIALTIES = ['All', 'General Practitioner', 'Pediatrician', 'Dermatologist', 'Cardiologist', 'Neurologist'];

function DoctorListStep({
    doctors,
    onSelect,
}: {
    doctors: Doctor[];
    onSelect: (doc: Doctor) => void;
}) {
    const [search, setSearch]   = useState('');
    const [filter, setFilter]   = useState('All');
    const [showFilter, setShowFilter] = useState(false);
    const [onlineOnly, setOnlineOnly] = useState(false);

    const filtered = doctors.filter(d => {
        const name = `${d.first_name} ${d.last_name}`.toLowerCase();
        const matchSearch = name.includes(search.toLowerCase()) || d.bio.specialty.toLowerCase().includes(search.toLowerCase());
        const matchSpec   = filter === 'All' || d.bio.specialty === filter;
        const matchOnline = !onlineOnly || d.is_online;
        return matchSearch && matchSpec && matchOnline;
    });

    const online  = filtered.filter(d => d.is_online);
    const offline = filtered.filter(d => !d.is_online);

    return (
        <div className="flex flex-col gap-5" style={{ animation: 'ealaga-up 0.4s ease both' }}>

            {/* Banner */}
            <div className="relative rounded-3xl overflow-hidden bg-[#347928] px-6 py-6
                shadow-[0_12px_40px_rgba(52,121,40,0.22)]">
                <div className="absolute inset-0 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle at 85% 20%, rgba(192,235,166,0.22) 0%, transparent 55%), radial-gradient(circle at 10% 85%, rgba(252,205,42,0.10) 0%, transparent 45%)' }} />
                <div className="absolute bottom-0 right-6 w-28 h-28 opacity-[0.12] pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1.5px, transparent 1.5px)', backgroundSize: '14px 14px' }} />
                <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 bg-[#FCCD2A] text-[#1a2e14]
                        text-[0.65rem] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
                        <span className="w-1.5 h-1.5 bg-[#1a2e14] rounded-full animate-pulse" />
                        {online.length} doctor{online.length !== 1 ? 's' : ''} online now
                    </div>
                    <h2 className="font-['Playfair_Display'] font-black text-white text-[1.55rem] leading-tight mb-1.5">
                        Connect with a Doctor
                    </h2>
                    <p className="text-white/65 text-sm leading-relaxed max-w-md">
                        Choose a licensed healthcare professional for a real-time chat or video consultation.
                        Affordable, fast, and secure.
                    </p>
                </div>
            </div>

            {/* Search + filter row */}
            <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#556b4a]" />
                    <input
                        type="text"
                        placeholder="Search by name or specialty…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-white border-[1.5px] border-[#347928]/12
                            rounded-xl text-sm text-[#1a2e14] placeholder-[#556b4a]/50
                            focus:outline-none focus:border-[#C0EBA6] focus:shadow-[0_0_0_3px_rgba(192,235,166,0.25)]
                            transition-all"
                    />
                </div>
                <button
                    onClick={() => setShowFilter(f => !f)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border-[1.5px] text-sm font-semibold
                        transition-all duration-200
                        ${showFilter
                            ? 'bg-[#347928] text-white border-[#347928] shadow-[0_4px_14px_rgba(52,121,40,0.22)]'
                            : 'bg-white border-[#347928]/12 text-[#556b4a] hover:border-[#C0EBA6]'}`}>
                    <Filter className="w-4 h-4" />
                    <span className="hidden sm:inline">Filter</span>
                </button>
                <button
                    onClick={() => setOnlineOnly(o => !o)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border-[1.5px] text-sm font-semibold
                        transition-all duration-200
                        ${onlineOnly
                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-[0_4px_14px_rgba(16,185,129,0.22)]'
                            : 'bg-white border-[#347928]/12 text-[#556b4a] hover:border-[#C0EBA6]'}`}>
                    <span className={`w-2 h-2 rounded-full ${onlineOnly ? 'bg-white' : 'bg-emerald-500'}`} />
                    <span className="hidden sm:inline">Online</span>
                </button>
            </div>

            {/* Specialty pills */}
            {showFilter && (
                <div className="flex flex-wrap gap-2" style={{ animation: 'ealaga-up 0.2s ease both' }}>
                    {SPECIALTIES.map(s => (
                        <button key={s} onClick={() => setFilter(s)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border-[1.5px] transition-all duration-200
                                ${filter === s
                                    ? 'bg-[#347928] text-white border-[#347928] shadow-[0_3px_10px_rgba(52,121,40,0.22)]'
                                    : 'bg-white border-[#347928]/15 text-[#556b4a] hover:border-[#C0EBA6]'}`}>
                            {s}
                        </button>
                    ))}
                </div>
            )}

            {/* Results */}
            {filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border-[1.5px] border-dashed border-[#347928]/20 p-10 flex flex-col items-center text-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[#C0EBA6]/40 flex items-center justify-center text-2xl">🔍</div>
                    <p className="font-bold text-sm text-[#1a2e14]">No doctors found</p>
                    <p className="text-xs text-[#556b4a]">Try adjusting your search or filter criteria.</p>
                </div>
            ) : (
                <>
                    {/* Online doctors */}
                    {online.length > 0 && (
                        <div>
                            <SectionLabel>Available Now</SectionLabel>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-2">
                                {online.map(doc => (
                                    <DoctorCard key={doc.id} doctor={doc} onSelect={onSelect} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Offline doctors */}
                    {!onlineOnly && offline.length > 0 && (
                        <div>
                            <SectionLabel>Schedule Appointment</SectionLabel>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-2">
                                {offline.map(doc => (
                                    <DoctorCard key={doc.id} doctor={doc} onSelect={onSelect} />
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

function DoctorCard({ doctor, onSelect }: { doctor: Doctor; onSelect: (d: Doctor) => void }) {
    return (
        <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-4 flex flex-col gap-3
            hover:border-[#C0EBA6] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(52,121,40,0.11)]
            transition-all duration-250 shadow-[0_2px_8px_rgba(52,121,40,0.05)]">
            <div className="flex items-start gap-3">
                <DoctorAvatar doctor={doctor} size="lg" />
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-[#1a2e14] truncate">
                        Dr. {doctor.first_name} {doctor.last_name}
                    </p>
                    <p className="text-xs text-[#556b4a] truncate">{doctor.bio.specialty}</p>
                    <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3 h-3 fill-[#FCCD2A] text-[#FCCD2A]" />
                        <span className="text-xs font-bold text-[#1a2e14]">{doctor.rating.toFixed(1)}</span>
                        <span className="text-xs text-[#556b4a]">
                            ({doctor.total_reviews}) · {doctor.bio.experience}yr exp
                        </span>
                    </div>
                </div>
            </div>

            {/* Meta row */}
            <div className="flex items-center justify-between text-xs border-t border-[#347928]/07 pt-2.5">
                <span className="font-bold text-[#347928]">
                    ₱{doctor.bio.fee}<span className="font-normal text-[#556b4a]">/session</span>
                </span>
                {doctor.is_online
                    ? <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Available Now
                      </span>
                    : <span className="text-[#556b4a]">Offline · Schedule only</span>}
            </div>

            {/* License & schedule */}
            <div className="flex flex-col gap-1 text-[0.65rem] text-[#556b4a]">
                <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3 h-3 text-[#347928]" />
                    PRC License: {doctor.bio.license_no}
                </span>
                {doctor.bio.set_schedule && (
                    <span className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-[#347928]" />
                        {doctor.bio.set_schedule}
                    </span>
                )}
            </div>

            {/* CTA */}
            <div className="flex gap-2 pt-0.5">
                {doctor.is_online ? (
                    <>
                        <button
                            onClick={() => onSelect(doctor)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#347928] text-white
                                text-xs font-bold hover:bg-[#235119] transition-colors shadow-[0_4px_12px_rgba(52,121,40,0.22)]">
                            <MessageCircle className="w-3.5 h-3.5" /> Consult Now
                        </button>
                        <Link href={route('patient.appointments')}
                            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#FCCD2A]
                                text-[#1a2e14] text-xs font-bold hover:opacity-90 transition-opacity
                                shadow-[0_4px_12px_rgba(252,205,42,0.28)] no-underline">
                            <CalendarDays className="w-3.5 h-3.5" />
                        </Link>
                    </>
                ) : (
                    <Link href={route('patient.appointments')}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl
                            bg-[#FCCD2A] text-[#1a2e14] text-xs font-bold hover:opacity-90 transition-opacity
                            shadow-[0_4px_12px_rgba(252,205,42,0.28)] no-underline">
                        <CalendarDays className="w-3.5 h-3.5" /> Schedule Appointment
                    </Link>
                )}
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 2 – Select consultation mode
// ─────────────────────────────────────────────────────────────────────────────

function SelectModeStep({
    doctor,
    onBack,
    onNext,
}: {
    doctor: Doctor;
    onBack: () => void;
    onNext: (mode: 'chat' | 'video') => void;
}) {
    const [mode, setMode] = useState<'chat' | 'video' | null>(null);

    return (
        <div className="flex flex-col gap-5" style={{ animation: 'ealaga-up 0.35s ease both' }}>

            {/* Doctor profile card */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/10 p-5 flex items-center gap-4
                shadow-[0_4px_16px_rgba(52,121,40,0.08)]">
                <DoctorAvatar doctor={doctor} size="xl" />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-xl">
                            Dr. {doctor.first_name} {doctor.last_name}
                        </h2>
                        <span className="flex items-center gap-1 text-[0.65rem] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Online
                        </span>
                    </div>
                    <p className="text-sm text-[#556b4a]">{doctor.bio.specialty} · {doctor.bio.experience} yrs experience</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-[#FCCD2A] text-[#FCCD2A]" />
                            <span className="text-xs font-bold text-[#1a2e14]">{doctor.rating.toFixed(1)}</span>
                            <span className="text-xs text-[#556b4a]">({doctor.total_reviews} reviews)</span>
                        </div>
                        <span className="flex items-center gap-1 text-xs text-[#556b4a]">
                            <ShieldCheck className="w-3 h-3 text-[#347928]" />
                            {doctor.bio.license_no}
                        </span>
                    </div>
                </div>
                <div className="hidden sm:flex flex-col items-end gap-1">
                    <p className="font-['Playfair_Display'] font-black text-[#347928] text-2xl">₱{doctor.bio.fee}</p>
                    <p className="text-xs text-[#556b4a]">per session</p>
                </div>
            </div>

            {/* Mode selection */}
            <div>
                <SectionLabel>Choose Consultation Mode</SectionLabel>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">

                    {/* Chat */}
                    <button
                        onClick={() => setMode('chat')}
                        className={`relative flex flex-col gap-4 p-5 rounded-2xl border-[2px] text-left
                            transition-all duration-250 hover:-translate-y-0.5
                            ${mode === 'chat'
                                ? 'border-[#347928] bg-[#347928]/05 shadow-[0_8px_28px_rgba(52,121,40,0.18)]'
                                : 'border-[#347928]/12 bg-white hover:border-[#C0EBA6] shadow-[0_2px_8px_rgba(52,121,40,0.05)]'}`}>
                        {mode === 'chat' && (
                            <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#347928] flex items-center justify-center">
                                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                            </span>
                        )}
                        <div className="w-12 h-12 rounded-2xl bg-[#FCCD2A]/20 flex items-center justify-center">
                            <MessageCircle className="w-6 h-6 text-[#347928]" />
                        </div>
                        <div>
                            <p className="font-bold text-[#1a2e14] text-base">Text Chat</p>
                            <p className="text-xs text-[#556b4a] mt-1 leading-relaxed">
                                Send messages, describe symptoms, and share images with your doctor via secure text chat.
                                Best for follow-ups and non-urgent consultations.
                            </p>
                        </div>
                        <ul className="flex flex-col gap-1.5">
                            {['Text & image messaging', 'File upload support', 'Low bandwidth required', 'Best for follow-ups'].map(f => (
                                <li key={f} className="flex items-center gap-2 text-xs text-[#556b4a]">
                                    <span className="w-4 h-4 rounded-full bg-[#C0EBA6]/50 flex items-center justify-center flex-shrink-0">
                                        <CheckCircle2 className="w-2.5 h-2.5 text-[#347928]" />
                                    </span>
                                    {f}
                                </li>
                            ))}
                        </ul>
                        <div className="flex items-center justify-between border-t border-[#347928]/08 pt-3 text-sm">
                            <span className="font-bold text-[#347928]">₱{doctor.bio.fee}</span>
                            <span className="text-xs text-[#556b4a]">Same fee</span>
                        </div>
                    </button>

                    {/* Video */}
                    <button
                        onClick={() => setMode('video')}
                        className={`relative flex flex-col gap-4 p-5 rounded-2xl border-[2px] text-left
                            transition-all duration-250 hover:-translate-y-0.5
                            ${mode === 'video'
                                ? 'border-[#347928] bg-[#347928]/05 shadow-[0_8px_28px_rgba(52,121,40,0.18)]'
                                : 'border-[#347928]/12 bg-white hover:border-[#C0EBA6] shadow-[0_2px_8px_rgba(52,121,40,0.05)]'}`}>
                        {mode === 'video' && (
                            <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#347928] flex items-center justify-center">
                                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                            </span>
                        )}
                        <div className="w-12 h-12 rounded-2xl bg-[#347928]/10 flex items-center justify-center">
                            <Video className="w-6 h-6 text-[#347928]" />
                        </div>
                        <div>
                            <p className="font-bold text-[#1a2e14] text-base">Video Call</p>
                            <p className="text-xs text-[#556b4a] mt-1 leading-relaxed">
                                Face-to-face consultation with your doctor via secure video call.
                                Ideal for more detailed assessments and first-time consultations.
                            </p>
                        </div>
                        <ul className="flex flex-col gap-1.5">
                            {['HD video & audio', 'Screen sharing', 'Requires 1–2 Mbps', 'Best for first visits'].map(f => (
                                <li key={f} className="flex items-center gap-2 text-xs text-[#556b4a]">
                                    <span className="w-4 h-4 rounded-full bg-[#C0EBA6]/50 flex items-center justify-center flex-shrink-0">
                                        <CheckCircle2 className="w-2.5 h-2.5 text-[#347928]" />
                                    </span>
                                    {f}
                                </li>
                            ))}
                        </ul>
                        <div className="flex items-center justify-between border-t border-[#347928]/08 pt-3 text-sm">
                            <span className="font-bold text-[#347928]">₱{doctor.bio.fee}</span>
                            <span className="text-xs text-[#556b4a]">Same fee</span>
                        </div>
                    </button>
                </div>
            </div>

            {/* Symptoms pre-fill */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/10 p-5
                shadow-[0_2px_8px_rgba(52,121,40,0.05)]">
                <SectionLabel>Describe Your Symptoms (optional)</SectionLabel>
                <p className="text-xs text-[#556b4a] mb-3">
                    Sharing symptoms helps the doctor prepare before your session starts.
                </p>
                <textarea
                    rows={4}
                    placeholder="E.g. I have had a headache for 3 days, mild fever, and sore throat…"
                    className="w-full px-4 py-3 bg-[#FFFBE6] border-[1.5px] border-[#347928]/12 rounded-xl
                        text-sm text-[#1a2e14] placeholder-[#556b4a]/40 resize-none
                        focus:outline-none focus:border-[#C0EBA6] focus:shadow-[0_0_0_3px_rgba(192,235,166,0.20)]
                        transition-all"
                />
            </div>

            {/* Nav buttons */}
            <div className="flex items-center justify-between gap-3 pt-1">
                <button onClick={onBack}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-[1.5px]
                        border-[#347928]/15 bg-white text-sm font-semibold text-[#556b4a]
                        hover:border-[#C0EBA6] transition-all">
                    <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                    disabled={!mode}
                    onClick={() => mode && onNext(mode)}
                    className={`flex items-center gap-2 px-7 py-2.5 rounded-xl text-sm font-bold transition-all duration-200
                        ${mode
                            ? 'bg-[#347928] text-white shadow-[0_6px_20px_rgba(52,121,40,0.28)] hover:bg-[#235119] hover:shadow-[0_10px_28px_rgba(52,121,40,0.38)]'
                            : 'bg-[#347928]/25 text-white/50 cursor-not-allowed'}`}>
                    Continue to Payment <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 3 – Payment
// ─────────────────────────────────────────────────────────────────────────────

const PAYMENT_METHODS = [
    { id: 'gcash',    label: 'GCash',        icon: <Smartphone className="w-5 h-5" />, color: 'bg-blue-50 border-blue-200 text-blue-700' },
    { id: 'maya',     label: 'Maya',         icon: <Wallet className="w-5 h-5" />,     color: 'bg-green-50 border-green-200 text-green-700' },
    { id: 'card',     label: 'Credit / Debit Card', icon: <CreditCard className="w-5 h-5" />, color: 'bg-purple-50 border-purple-200 text-purple-700' },
    { id: 'otc',      label: 'Over the Counter', icon: <Wallet className="w-5 h-5" />, color: 'bg-amber-50 border-amber-200 text-amber-700' },
];

function PaymentStep({
    doctor,
    mode,
    onBack,
    onNext,
}: {
    doctor: Doctor;
    mode: 'chat' | 'video';
    onBack: () => void;
    onNext: () => void;
}) {
    const [payMethod, setPayMethod] = useState<string | null>(null);
    const [agreed, setAgreed]       = useState(false);
    const [processing, setProcessing] = useState(false);

    const handlePay = () => {
        if (!payMethod || !agreed) return;
        setProcessing(true);
        setTimeout(() => { setProcessing(false); onNext(); }, 2000);
    };

    if (processing) {
        return <SectionLoader message="Processing your payment…" />;
    }

    return (
        <div className="flex flex-col gap-5" style={{ animation: 'ealaga-up 0.35s ease both' }}>

            {/* Order summary */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/10 p-5
                shadow-[0_4px_16px_rgba(52,121,40,0.08)]">
                <SectionLabel>Order Summary</SectionLabel>
                <div className="flex items-center gap-3 mt-3">
                    <DoctorAvatar doctor={doctor} size="md" />
                    <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-[#1a2e14]">Dr. {doctor.first_name} {doctor.last_name}</p>
                        <p className="text-xs text-[#556b4a]">{doctor.bio.specialty}</p>
                    </div>
                    <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full
                        ${mode === 'video' ? 'bg-[#347928]/10 text-[#347928]' : 'bg-[#FCCD2A]/30 text-[#7a5c00]'}`}>
                        {mode === 'video' ? <Video className="w-3 h-3" /> : <MessageCircle className="w-3 h-3" />}
                        {mode === 'video' ? 'Video Call' : 'Chat'}
                    </span>
                </div>
                <div className="mt-4 flex flex-col gap-2 text-sm border-t border-[#347928]/08 pt-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[#556b4a]">Consultation fee</span>
                        <span className="font-semibold text-[#1a2e14]">₱{doctor.bio.fee}.00</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-[#556b4a]">Service charge</span>
                        <span className="font-semibold text-[#1a2e14]">₱0.00</span>
                    </div>
                    <div className="h-px bg-[#347928]/08" />
                    <div className="flex items-center justify-between">
                        <span className="font-bold text-[#1a2e14]">Total</span>
                        <span className="font-['Playfair_Display'] font-black text-[#347928] text-xl">
                            ₱{doctor.bio.fee}.00
                        </span>
                    </div>
                </div>
            </div>

            {/* Payment method */}
            <div>
                <SectionLabel>Payment Method</SectionLabel>
                <div className="grid grid-cols-2 gap-3 mt-2">
                    {PAYMENT_METHODS.map(pm => (
                        <button key={pm.id} onClick={() => setPayMethod(pm.id)}
                            className={`flex items-center gap-3 p-4 rounded-2xl border-[2px] text-left
                                transition-all duration-200 hover:-translate-y-0.5
                                ${payMethod === pm.id
                                    ? 'border-[#347928] bg-[#347928]/05 shadow-[0_6px_20px_rgba(52,121,40,0.15)]'
                                    : 'border-[#347928]/12 bg-white hover:border-[#C0EBA6] shadow-[0_2px_8px_rgba(52,121,40,0.04)]'}`}>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border-[1.5px] ${pm.color}`}>
                                {pm.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-[#1a2e14] truncate">{pm.label}</p>
                            </div>
                            {payMethod === pm.id && (
                                <CheckCircle2 className="w-4 h-4 text-[#347928] flex-shrink-0" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-3 bg-amber-50 border-[1.5px] border-amber-200 rounded-2xl px-4 py-3">
                <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 leading-relaxed">
                    This is a secure payment processed by eAlaga. Your session will be confirmed immediately after successful payment.
                    Cancellations made within 30 minutes of the session are non-refundable.
                </p>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer group">
                <div className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border-2 transition-all
                    ${agreed ? 'bg-[#347928] border-[#347928]' : 'bg-white border-[#347928]/25 group-hover:border-[#347928]/50'}`}
                    onClick={() => setAgreed(a => !a)}>
                    {agreed && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </div>
                <p className="text-xs text-[#556b4a] leading-relaxed">
                    I agree to eAlaga's{' '}
                    <a href="#" className="text-[#347928] font-semibold hover:underline">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-[#347928] font-semibold hover:underline">Privacy Policy</a>.
                    I understand that medical advice provided here does not replace in-person clinical diagnosis.
                </p>
            </label>

            {/* Nav */}
            <div className="flex items-center justify-between gap-3 pt-1">
                <button onClick={onBack}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-[1.5px]
                        border-[#347928]/15 bg-white text-sm font-semibold text-[#556b4a]
                        hover:border-[#C0EBA6] transition-all">
                    <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                    disabled={!payMethod || !agreed}
                    onClick={handlePay}
                    className={`flex items-center gap-2 px-7 py-2.5 rounded-xl text-sm font-bold transition-all duration-200
                        ${payMethod && agreed
                            ? 'bg-[#347928] text-white shadow-[0_6px_20px_rgba(52,121,40,0.28)] hover:bg-[#235119]'
                            : 'bg-[#347928]/25 text-white/50 cursor-not-allowed'}`}>
                    <CreditCard className="w-4 h-4" /> Pay ₱{doctor.bio.fee}.00
                </button>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 4 – Consultation interface (chat or video)
// ─────────────────────────────────────────────────────────────────────────────

interface ChatMessage {
    id: number;
    from: 'patient' | 'doctor';
    text: string;
    time: string;
}

function ConsultationStep({
    doctor,
    mode,
    user,
    onEnd,
}: {
    doctor: Doctor;
    mode: 'chat' | 'video';
    user: AuthUser;
    onEnd: () => void;
}) {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: 1, from: 'doctor', text: `Good day! I'm Dr. ${doctor.last_name}. How can I help you today?`, time: now() },
    ]);
    const [input, setInput] = useState('');
    const [micOn, setMicOn] = useState(true);
    const [camOn, setCamOn] = useState(true);
    const [endConfirm, setEndConfirm] = useState(false);
    const [ending, setEnding]         = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    function now() {
        return new Date().toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', hour12: true });
    }

    function send() {
        if (!input.trim()) return;
        const msg: ChatMessage = { id: Date.now(), from: 'patient', text: input.trim(), time: now() };
        setMessages(m => [...m, msg]);
        setInput('');
        // Simulate doctor reply
        setTimeout(() => {
            setMessages(m => [...m, {
                id: Date.now() + 1,
                from: 'doctor',
                text: 'Thank you for sharing that. Can you describe when the symptoms started and if you have any allergies to medication?',
                time: now(),
            }]);
        }, 2000);
    }

    function handleEnd() {
        setEnding(true);
        setTimeout(() => { setEnding(false); onEnd(); }, 2000);
    }

    if (ending) return <SectionLoader message="Saving your consultation summary…" />;

    return (
        <div className="flex flex-col gap-4" style={{ animation: 'ealaga-up 0.35s ease both' }}>

            {/* Session header */}
            <div className="bg-[#347928] rounded-2xl px-5 py-4 flex items-center gap-3
                shadow-[0_8px_28px_rgba(52,121,40,0.22)]">
                <DoctorAvatar doctor={doctor} size="md" />
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-sm truncate">Dr. {doctor.first_name} {doctor.last_name}</p>
                    <p className="text-white/60 text-xs">{doctor.bio.specialty}</p>
                </div>
                <div className="flex items-center gap-1.5 bg-white/15 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                    {mode === 'video' ? 'Video Call' : 'Chat'} · Live
                </div>
            </div>

            {/* Video call UI (shown only in video mode) */}
            {mode === 'video' && (
                <div className="relative bg-[#1a2e14] rounded-2xl overflow-hidden aspect-video
                    shadow-[0_12px_40px_rgba(0,0,0,0.25)]">
                    {/* Remote video placeholder */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                        <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl"
                            style={{ background: 'linear-gradient(135deg,#C0EBA6,#347928)' }}>
                            👨‍⚕️
                        </div>
                        <p className="text-white/70 text-sm font-medium">Dr. {doctor.first_name} {doctor.last_name}</p>
                        <div className="flex items-center gap-1.5 text-white/50 text-xs">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                            Connected
                        </div>
                    </div>
                    {/* Self-view */}
                    <div className="absolute bottom-3 right-3 w-28 aspect-video bg-[#0d1a09] rounded-xl
                        flex items-center justify-center border-2 border-[#347928]/40
                        shadow-[0_4px_16px_rgba(0,0,0,0.40)]">
                        {camOn
                            ? <div className="w-10 h-10 rounded-full bg-[#C0EBA6]/20 flex items-center justify-center text-2xl">😊</div>
                            : <div className="flex flex-col items-center gap-1"><VideoOff className="w-5 h-5 text-white/40" /><p className="text-white/30 text-[0.6rem]">Camera off</p></div>
                        }
                    </div>
                    {/* Video controls */}
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
                        <button onClick={() => setMicOn(m => !m)}
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all
                                ${micOn ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-red-500 text-white hover:bg-red-600'}`}>
                            {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                        </button>
                        <button onClick={() => setCamOn(c => !c)}
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all
                                ${camOn ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-red-500 text-white hover:bg-red-600'}`}>
                            {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                        </button>
                        <button onClick={() => setEndConfirm(true)}
                            className="w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-all">
                            <PhoneOff className="w-4 h-4" />
                        </button>
                        <button className="w-9 h-9 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-all">
                            <Maximize2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Chat panel */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/10
                shadow-[0_4px_16px_rgba(52,121,40,0.08)] flex flex-col overflow-hidden"
                style={{ height: mode === 'video' ? '300px' : '420px' }}>

                {/* Messages */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                    {messages.map(msg => (
                        <div key={msg.id}
                            className={`flex items-end gap-2 ${msg.from === 'patient' ? 'flex-row-reverse' : ''}`}>
                            {msg.from === 'doctor' && <DoctorAvatar doctor={doctor} size="sm" />}
                            <div className={`max-w-[72%] flex flex-col gap-0.5
                                ${msg.from === 'patient' ? 'items-end' : 'items-start'}`}>
                                <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                                    ${msg.from === 'patient'
                                        ? 'bg-[#347928] text-white rounded-br-sm shadow-[0_4px_12px_rgba(52,121,40,0.22)]'
                                        : 'bg-[#FFFBE6] text-[#1a2e14] rounded-bl-sm border border-[#347928]/10'}`}>
                                    {msg.text}
                                </div>
                                <span className="text-[0.58rem] text-[#556b4a]/50 px-1">{msg.time}</span>
                            </div>
                            {msg.from === 'patient' && (
                                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                                    style={{ background: 'linear-gradient(135deg,#C0EBA6,#347928)' }}>
                                    <User className="w-4 h-4 text-white" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Input bar */}
                <div className="border-t border-[#347928]/08 px-4 py-3 flex items-center gap-2">
                    <button className="w-8 h-8 rounded-xl bg-[#C0EBA6]/30 flex items-center justify-center
                        text-[#347928] hover:bg-[#C0EBA6]/50 transition-colors flex-shrink-0">
                        <Paperclip className="w-4 h-4" />
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                        placeholder="Type a message…"
                        className="flex-1 bg-[#FFFBE6] border-[1.5px] border-[#347928]/12 rounded-xl
                            px-4 py-2 text-sm text-[#1a2e14] placeholder-[#556b4a]/40
                            focus:outline-none focus:border-[#C0EBA6] transition-all"
                    />
                    <button onClick={send}
                        className="w-9 h-9 rounded-xl bg-[#347928] flex items-center justify-center
                            text-white hover:bg-[#235119] transition-colors flex-shrink-0
                            shadow-[0_3px_10px_rgba(52,121,40,0.28)] disabled:opacity-40"
                        disabled={!input.trim()}>
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* End session CTA */}
            {mode === 'chat' && (
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[#556b4a]">
                        <ShieldCheck className="w-4 h-4 text-[#347928]" />
                        End-to-end encrypted · HIPAA compliant
                    </div>
                    <button onClick={() => setEndConfirm(true)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-50 border-[1.5px]
                            border-red-200 text-red-600 text-sm font-bold hover:bg-red-100 transition-all">
                        <PhoneOff className="w-4 h-4" /> End Session
                    </button>
                </div>
            )}

            {/* End confirm modal */}
            {endConfirm && (
                <div className="fixed inset-0 z-[99] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
                    <div className="bg-white rounded-3xl shadow-[0_30px_80px_rgba(0,0,0,0.20)] p-7 max-w-sm w-full"
                        style={{ animation: 'ealaga-up 0.2s ease both' }}>
                        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center text-2xl mx-auto mb-4">
                            📋
                        </div>
                        <h3 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-xl text-center mb-2">
                            End Consultation?
                        </h3>
                        <p className="text-xs text-[#556b4a] text-center leading-relaxed mb-6">
                            Your session summary, diagnosis notes, and chat history will be saved to your consultation history.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setEndConfirm(false)}
                                className="flex-1 py-2.5 rounded-xl border-[1.5px] border-[#347928]/15
                                    text-sm font-semibold text-[#556b4a] hover:border-[#C0EBA6] transition-all">
                                Cancel
                            </button>
                            <button onClick={handleEnd}
                                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white
                                    text-sm font-bold hover:bg-red-600 transition-all
                                    shadow-[0_4px_14px_rgba(239,68,68,0.30)]">
                                End Session
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Summary screen (after session ends)
// ─────────────────────────────────────────────────────────────────────────────

function ConsultationSummary({ doctor, onDone }: { doctor: Doctor; onDone: () => void }) {
    return (
        <div className="flex flex-col items-center gap-6 py-8" style={{ animation: 'ealaga-up 0.4s ease both' }}>
            <div className="w-20 h-20 rounded-full bg-[#C0EBA6]/40 flex items-center justify-center text-4xl">✅</div>
            <div className="text-center">
                <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-2xl mb-1.5">
                    Session Complete
                </h2>
                <p className="text-sm text-[#556b4a] max-w-sm mx-auto leading-relaxed">
                    Your consultation with Dr. {doctor.first_name} {doctor.last_name} has ended.
                    Your session summary has been saved.
                </p>
            </div>

            {/* Summary card */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/10 p-5 w-full max-w-md
                shadow-[0_4px_16px_rgba(52,121,40,0.08)]">
                <SectionLabel>Session Summary</SectionLabel>
                <div className="flex flex-col gap-3 mt-3 text-sm">
                    {[
                        { label: 'Doctor', value: `Dr. ${doctor.first_name} ${doctor.last_name}` },
                        { label: 'Specialty', value: doctor.bio.specialty },
                        { label: 'Date', value: new Date().toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' }) },
                        { label: 'Duration', value: 'Approx. 15 minutes' },
                        { label: 'Fee Paid', value: `₱${doctor.bio.fee}.00` },
                        { label: 'Status', value: 'Completed' },
                    ].map(row => (
                        <div key={row.label} className="flex items-center justify-between border-b border-[#347928]/06 pb-2 last:border-0 last:pb-0">
                            <span className="text-[#556b4a] text-xs">{row.label}</span>
                            <span className="font-semibold text-[#1a2e14] text-xs">{row.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Rate experience */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/10 p-5 w-full max-w-md
                shadow-[0_2px_8px_rgba(52,121,40,0.05)]">
                <SectionLabel>Rate Your Experience</SectionLabel>
                <div className="flex items-center gap-2 mt-3">
                    {[1,2,3,4,5].map(n => (
                        <button key={n} className="w-10 h-10 rounded-xl flex items-center justify-center
                            hover:bg-[#FCCD2A]/20 transition-colors group">
                            <Star className="w-6 h-6 text-[#FCCD2A]/40 group-hover:text-[#FCCD2A] transition-colors" />
                        </button>
                    ))}
                </div>
                <textarea rows={3} placeholder="Leave a comment for the doctor (optional)…"
                    className="w-full mt-3 px-4 py-2.5 bg-[#FFFBE6] border-[1.5px] border-[#347928]/12 rounded-xl
                        text-sm text-[#1a2e14] placeholder-[#556b4a]/40 resize-none
                        focus:outline-none focus:border-[#C0EBA6] transition-all" />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                <Link href={route('patient.appointments')}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                        border-[1.5px] border-[#347928]/15 bg-white text-sm font-semibold
                        text-[#556b4a] hover:border-[#C0EBA6] transition-all no-underline">
                    <CalendarDays className="w-4 h-4" /> View History
                </Link>
                <button onClick={onDone}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                        bg-[#347928] text-white text-sm font-bold
                        hover:bg-[#235119] transition-all
                        shadow-[0_6px_20px_rgba(52,121,40,0.28)]">
                    Consult Again <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Consultation Content
// ─────────────────────────────────────────────────────────────────────────────

type ConsultStep = 'list' | 'mode' | 'payment' | 'consult' | 'summary';

function ConsultationContent({ user, availableDoctors }: { user: AuthUser; availableDoctors: Doctor[] }) {
    const [step, setStep]         = useState<ConsultStep>('list');
    const [doctor, setDoctor]     = useState<Doctor | null>(null);
    const [mode, setMode]         = useState<'chat' | 'video' | null>(null);
    const [innerLoading, setInnerLoading] = useState(false);

    const doctors = availableDoctors.length > 0 ? availableDoctors : MOCK_DOCTORS;

    const stepIndex: Record<ConsultStep, number> = {
        list: 0, mode: 1, payment: 2, consult: 3, summary: 3,
    };

    function goStep(next: ConsultStep, delay = 0) {
        if (delay > 0) {
            setInnerLoading(true);
            setTimeout(() => { setInnerLoading(false); setStep(next); }, delay);
        } else {
            setStep(next);
        }
    }

    function handleSelectDoctor(doc: Doctor) {
        setDoctor(doc);
        goStep('mode', 600);
    }

    function handleSelectMode(m: 'chat' | 'video') {
        setMode(m);
        goStep('payment', 0);
    }

    if (innerLoading) return <SectionLoader message="Connecting to doctor profile…" />;

    return (
        <div className="flex flex-col gap-6 pb-8" style={{ animation: 'ealaga-up 0.4s ease both' }}>

            {/* Steps indicator (hide on summary) */}
            {step !== 'summary' && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <SectionLabel>Online Consultation</SectionLabel>
                            <p className="text-xs text-[#556b4a] mt-0.5">
                                {step === 'list'    && 'Step 1 of 4 · Choose a licensed doctor'}
                                {step === 'mode'    && 'Step 2 of 4 · Choose how to connect'}
                                {step === 'payment' && 'Step 3 of 4 · Secure payment'}
                                {step === 'consult' && 'Step 4 of 4 · Active consultation'}
                            </p>
                        </div>
                        {step !== 'list' && (
                            <button onClick={() => {
                                if (step === 'consult' || step === 'payment') return; // handled in-step
                                goStep(step === 'mode' ? 'list' : 'mode');
                            }}
                                className="flex items-center gap-1.5 text-xs font-semibold text-[#556b4a]
                                    hover:text-[#347928] transition-colors">
                                <ArrowLeft className="w-3.5 h-3.5" /> Back
                            </button>
                        )}
                    </div>
                    <StepsIndicator current={stepIndex[step]} />
                </div>
            )}

            {/* Step renderers */}
            {step === 'list' && (
                <DoctorListStep doctors={doctors} onSelect={handleSelectDoctor} />
            )}
            {step === 'mode' && doctor && (
                <SelectModeStep
                    doctor={doctor}
                    onBack={() => goStep('list')}
                    onNext={handleSelectMode}
                />
            )}
            {step === 'payment' && doctor && mode && (
                <PaymentStep
                    doctor={doctor}
                    mode={mode}
                    onBack={() => goStep('mode')}
                    onNext={() => goStep('consult', 800)}
                />
            )}
            {step === 'consult' && doctor && mode && (
                <ConsultationStep
                    doctor={doctor}
                    mode={mode}
                    user={user}
                    onEnd={() => goStep('summary', 0)}
                />
            )}
            {step === 'summary' && doctor && (
                <ConsultationSummary
                    doctor={doctor}
                    onDone={() => { setDoctor(null); setMode(null); goStep('list'); }}
                />
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export default function Consultation() {
    const {
        auth,
        availableDoctors = [],
        notifications    = 0,
    } = usePage<PageProps>().props;

    const user = auth.user;

    // Initial boot splash
    const [booting, setBooting] = useState(true);
    useEffect(() => {
        const t = setTimeout(() => setBooting(false), 1600);
        return () => clearTimeout(t);
    }, []);

    if (booting) return <LoadingScreen message="Loading consultations…" />;

    const activeTab: TabId = 'consultations';

    const CSS = `
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { font-family: 'DM Sans', sans-serif; }

        @keyframes ealaga-ring {
            0%,100% { transform: scale(0.93); opacity: .7; }
            50%      { transform: scale(1.07); opacity: .3; }
        }
        @keyframes ealaga-sweep {
            from { transform: rotate(0deg); }
            to   { transform: rotate(360deg); }
        }
        @keyframes ealaga-up {
            from { opacity: 0; transform: translateY(14px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes ealaga-dot {
            0%,100% { transform: scale(.85); opacity: .4; }
            50%      { transform: scale(1.15); opacity: 1; }
        }

        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #FFFBE6; }
        ::-webkit-scrollbar-thumb { background: #C0EBA6; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #347928; }

        .nav-active-bar {
            position: absolute;
            bottom: -18px; left: 50%; transform: translateX(-50%);
            width: 20px; height: 2px;
            background: #FCCD2A; border-radius: 999px;
        }
        .bottom-nav { padding-bottom: env(safe-area-inset-bottom, 0px); }
    `;

    return (
        <>
            <Head title="Consultations – eAlaga" />
            <style>{CSS}</style>

            {/* ══════════════════════════════════════════════════════════════
                DESKTOP  (md and above)
            ══════════════════════════════════════════════════════════════ */}
            <div className="hidden md:flex flex-col min-h-screen bg-[#FFFBE6]">

                {/* Top nav */}
                <header className="fixed top-0 left-0 right-0 z-40
                    flex items-center justify-between px-6 lg:px-10 py-3
                    bg-[#FFFBE6]/96 backdrop-blur-lg
                    border-b-[1.5px] border-[#347928]/10
                    shadow-[0_4px_24px_rgba(52,121,40,0.07)]">

                    <Link href={route('patient.dashboard')} className="flex items-center gap-2.5 no-underline flex-shrink-0">
                        <div className="w-9 h-9 bg-[#347928] rounded-xl flex items-center justify-center
                            shadow-[0_4px_14px_rgba(52,121,40,0.25)]">
                            <Stethoscope className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex flex-col leading-tight">
                            <span className="font-['Playfair_Display'] font-black text-[1.2rem] text-[#347928] tracking-tight">
                                eAlaga
                            </span>
                            <span className="hidden lg:block text-[0.52rem] text-[#556b4a] font-medium tracking-[0.06em] uppercase">
                                Affordable Healthcare Anytime, Anywhere
                            </span>
                        </div>
                    </Link>

                    <nav className="flex items-center gap-0.5">
                        {NAV.map(item => {
                            const active = activeTab === item.id;
                            return (
                                <Link key={item.id}
                                    href={route(item.route)}
                                    className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold
                                        transition-all duration-200 no-underline
                                        ${active
                                            ? 'bg-[#347928] text-white shadow-[0_4px_14px_rgba(52,121,40,0.22)]'
                                            : 'text-[#556b4a] hover:bg-[#347928]/08 hover:text-[#347928]'
                                        }`}>
                                    {item.icon}
                                    <span className="hidden lg:inline">{item.label}</span>
                                    {active && <span className="nav-active-bar" />}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <NotifBell count={notifications} />
                        <ProfileMenu user={user} />
                    </div>
                </header>

                {/* Desktop main */}
                <main className="mt-[65px] flex-1 px-6 lg:px-10 xl:px-16 py-7 max-w-[1200px] mx-auto w-full">
                    <ConsultationContent user={user} availableDoctors={availableDoctors} />
                </main>

                {/* Footer */}
                <footer className="border-t border-[#347928]/08 py-4 px-6
                    flex flex-wrap items-center justify-between gap-2 text-xs text-[#556b4a]/60">
                    <span>© 2025 eAlaga · Built for Filipino communities 🇵🇭</span>
                    <div className="flex gap-4">
                        {['Privacy Policy', 'Terms of Service', 'Help Center'].map(l => (
                            <a key={l} href="#" className="hover:text-[#347928] transition-colors">{l}</a>
                        ))}
                    </div>
                </footer>
            </div>

            {/* ══════════════════════════════════════════════════════════════
                MOBILE  (below md)
            ══════════════════════════════════════════════════════════════ */}
            <div className="flex flex-col min-h-screen bg-[#FFFBE6] md:hidden">

                {/* Mobile top bar */}
                <header className="fixed top-0 left-0 right-0 z-40
                    flex items-center justify-between px-4 py-3
                    bg-[#FFFBE6]/96 backdrop-blur-lg
                    border-b-[1.5px] border-[#347928]/10
                    shadow-[0_4px_20px_rgba(52,121,40,0.07)]">
                    <Link href={route('patient.dashboard')} className="flex items-center gap-2 no-underline">
                        <div className="w-8 h-8 bg-[#347928] rounded-lg flex items-center justify-center
                            shadow-[0_3px_10px_rgba(52,121,40,0.25)]">
                            <Stethoscope className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-['Playfair_Display'] font-black text-[1.1rem] text-[#347928] tracking-tight">
                            eAlaga
                        </span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <NotifBell count={notifications} />
                        <ProfileMenu user={user} />
                    </div>
                </header>

                {/* Mobile sub-header */}
                <div className="fixed top-[57px] left-0 right-0 z-30
                    bg-[#FFFBE6]/95 backdrop-blur-sm border-b border-[#347928]/06
                    px-4 pt-2.5 pb-2">
                    <h1 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-lg">
                        Consultations
                    </h1>
                </div>

                {/* Mobile main */}
                <main className="flex-1 px-4 pt-[108px] pb-[76px] overflow-y-auto">
                    <ConsultationContent user={user} availableDoctors={availableDoctors} />
                </main>

                {/* Mobile bottom nav */}
                <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-40
                    bg-white/97 backdrop-blur-lg border-t-[1.5px] border-[#347928]/10
                    shadow-[0_-4px_24px_rgba(52,121,40,0.09)]
                    flex items-stretch px-1">
                    {NAV.map(item => {
                        const active = activeTab === item.id;
                        return (
                            <Link key={item.id}
                                href={route(item.route)}
                                className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 px-1
                                    relative transition-all duration-200 no-underline
                                    ${active ? 'text-[#347928]' : 'text-[#556b4a]'}`}>
                                {active && (
                                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-full bg-[#FCCD2A]" />
                                )}
                                <span className={`transition-transform duration-200 ${active ? 'scale-110' : 'scale-100'}`}>
                                    {item.icon}
                                </span>
                                <span className={`text-[0.56rem] font-bold leading-none text-center transition-colors duration-200
                                    ${active ? 'text-[#347928]' : 'text-[#556b4a]'}`}>
                                    {item.mobileLabel}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </>
    );
}