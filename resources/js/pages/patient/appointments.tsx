/**
 * eAlaga – Patient Appointments / History Page
 * File: resources/js/pages/patient/appointments.tsx
 *
 * Routing used:
 *   route('patient.dashboard')
 *   route('patient.consultation')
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
    Stethoscope, CheckCircle2, User, X, Video, MessageCircle,
    ChevronDown, AlertTriangle, Search, Filter, Plus,
    FileText, RefreshCw, XCircle, Calendar, CreditCard,
    ChevronLeft, Download, Eye, Phone, MapPin, Info,
    ArrowRight, CheckCheck, Hourglass, Ban,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Types  (aligned with DB schema from spec)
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
    shown_info?: string;
}

interface AppointmentStats {
    totalAppointments: number;
    upcomingCount: number;
    completedCount: number;
    cancelledCount: number;
    pendingPayments: number;
    totalSpent: number;
}

interface PageProps {
    auth: { user: AuthUser };
    appointments: Appointment[];
    stats: AppointmentStats;
    notifications: number;
    recommendedDoctors: Doctor[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function formatDate(dt: string) {
    return new Date(dt).toLocaleDateString('en-PH', {
        month: 'short', day: 'numeric', year: 'numeric',
    });
}
function formatTime(dt: string) {
    return new Date(dt).toLocaleTimeString('en-PH', {
        hour: 'numeric', minute: '2-digit', hour12: true,
    });
}
function formatDateTime(dt: string) {
    return new Date(dt).toLocaleDateString('en-PH', {
        weekday: 'short', month: 'short', day: 'numeric',
        year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
    });
}
function timeFromNow(dt: string): string {
    const diff = new Date(dt).getTime() - Date.now();
    const days = Math.floor(diff / 86_400_000);
    const hours = Math.floor(diff / 3_600_000);
    if (diff < 0) return formatDate(dt);
    if (hours < 1) return 'In less than an hour';
    if (hours < 24) return `In ${hours}h`;
    if (days === 1) return 'Tomorrow';
    if (days < 7) return `In ${days} days`;
    return formatDate(dt);
}

function statusBadge(s: Appointment['status']) {
    return {
        pending:   'text-amber-700  bg-amber-50   border-amber-200',
        approved:  'text-[#235119] bg-[#C0EBA6]/50 border-[#C0EBA6]',
        completed: 'text-[#556b4a] bg-[#FFFBE6]   border-[#347928]/20',
        cancelled: 'text-red-700   bg-red-50      border-red-200',
    }[s];
}

const STATUS_LABEL: Record<Appointment['status'], string> = {
    pending: 'Pending', approved: 'Confirmed',
    completed: 'Completed', cancelled: 'Cancelled',
};

const STATUS_ICONS: Record<Appointment['status'], React.ReactNode> = {
    pending:   <Hourglass   className="w-3 h-3" />,
    approved:  <CheckCircle2 className="w-3 h-3" />,
    completed: <CheckCheck  className="w-3 h-3" />,
    cancelled: <Ban         className="w-3 h-3" />,
};

type FilterTab = 'all' | 'upcoming' | 'completed' | 'cancelled' | 'pending';
type SortKey   = 'date_desc' | 'date_asc' | 'status' | 'doctor';

const FILTER_TABS: { id: FilterTab; label: string }[] = [
    { id: 'all',       label: 'All' },
    { id: 'upcoming',  label: 'Upcoming' },
    { id: 'pending',   label: 'Pending' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' },
];

// ─────────────────────────────────────────────────────────────────────────────
// NAV  (matches dashboard.tsx exactly)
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
// Shared keyframe CSS
// ─────────────────────────────────────────────────────────────────────────────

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
        50%      { transform: scale(1.15); opacity: 1;  }
    }
    @keyframes ealaga-slide-in {
        from { opacity: 0; transform: translateX(24px); }
        to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes ealaga-modal-in {
        from { opacity: 0; transform: scale(0.94) translateY(16px); }
        to   { opacity: 1; transform: scale(1) translateY(0); }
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

    .appt-card { animation: ealaga-up 0.35s ease both; }
    .appt-card:nth-child(1) { animation-delay: 0.05s; }
    .appt-card:nth-child(2) { animation-delay: 0.10s; }
    .appt-card:nth-child(3) { animation-delay: 0.15s; }
    .appt-card:nth-child(4) { animation-delay: 0.20s; }
    .appt-card:nth-child(5) { animation-delay: 0.25s; }
    .appt-card:nth-child(6) { animation-delay: 0.30s; }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Loading Screen
// ─────────────────────────────────────────────────────────────────────────────

function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#FFFBE6]"
            aria-label="Loading eAlaga appointments">
            <div style={{ animation: 'ealaga-ring 2s ease-in-out infinite', background: 'rgba(192,235,166,0.35)' }}
                className="w-32 h-32 rounded-full flex items-center justify-center">
                <div className="w-[84px] h-[84px] rounded-[22px] bg-[#347928] flex items-center justify-center relative overflow-hidden shadow-[0_12px_40px_rgba(52,121,40,0.35)]">
                    <div style={{ animation: 'ealaga-sweep 2.4s linear infinite', background: 'conic-gradient(from 0deg, transparent 0%, rgba(255,251,230,0.8) 50%, transparent 100%)' }}
                        className="absolute inset-0 opacity-20" />
                    <CalendarDays className="w-10 h-10 text-white relative z-10" />
                </div>
            </div>
            <div className="mt-5 text-center" style={{ animation: 'ealaga-up 0.6s ease both' }}>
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
                <p className="text-[#556b4a] text-sm font-medium">Loading your appointments…</p>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section loading spinner (skeleton rows)
// ─────────────────────────────────────────────────────────────────────────────

function SectionLoader({ message = 'Loading…' }: { message?: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#347928] flex items-center justify-center shadow-[0_6px_20px_rgba(52,121,40,0.28)]">
                <CalendarDays className="w-7 h-7 text-white" />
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

function Skel({ className = '' }: { className?: string }) {
    return <div className={`rounded-xl animate-pulse ${className}`}
        style={{ background: 'rgba(52,121,40,0.07)' }} />;
}

function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-5 flex gap-4">
            <Skel className="w-12 h-12 rounded-full flex-shrink-0" />
            <div className="flex-1 flex flex-col gap-2.5">
                <div className="flex justify-between">
                    <Skel className="h-4 w-36" />
                    <Skel className="h-4 w-16 rounded-full" />
                </div>
                <Skel className="h-3 w-24" />
                <div className="flex gap-2">
                    <Skel className="h-3 w-28" />
                    <Skel className="h-3 w-20" />
                </div>
                <Skel className="h-3 w-full" />
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section label  (matches dashboard pattern)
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

// ─────────────────────────────────────────────────────────────────────────────
// Profile dropdown  (identical to dashboard)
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

// ─────────────────────────────────────────────────────────────────────────────
// Notification bell
// ─────────────────────────────────────────────────────────────────────────────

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
// Doctor avatar
// ─────────────────────────────────────────────────────────────────────────────

function DoctorAvatar({ doctor, size = 'md' }: { doctor: Doctor; size?: 'sm' | 'md' | 'lg' }) {
    const sz = { sm: 'w-8 h-8 text-base', md: 'w-11 h-11 text-lg', lg: 'w-14 h-14 text-2xl' }[size];
    return (
        <div className={`${sz} rounded-full flex items-center justify-center flex-shrink-0 relative`}
            style={{ background: 'linear-gradient(135deg,#C0EBA6,#347928)' }}>
            <span>👨‍⚕️</span>
            {doctor.is_online && (
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stat summary card
// ─────────────────────────────────────────────────────────────────────────────

function StatCard({
    icon, label, value, sub, accent = false,
}: {
    icon: React.ReactNode; label: string; value: string | number;
    sub?: string; accent?: boolean;
}) {
    return (
        <div className={`rounded-2xl p-5 border-[1.5px] flex flex-col gap-3.5
            hover:-translate-y-0.5 transition-all duration-300
            ${accent
                ? 'bg-[#347928] border-[#347928] shadow-[0_8px_28px_rgba(52,121,40,0.24)]'
                : 'bg-white border-[#347928]/10 shadow-[0_2px_10px_rgba(52,121,40,0.05)] hover:shadow-[0_10px_30px_rgba(52,121,40,0.10)] hover:border-[#C0EBA6]'
            }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                ${accent ? 'bg-white/15' : 'bg-[#C0EBA6]/50'}`}>
                <span className={accent ? 'text-white' : 'text-[#347928]'}>{icon}</span>
            </div>
            <div>
                <p className={`font-['Playfair_Display'] font-black text-[1.65rem] leading-none
                    ${accent ? 'text-white' : 'text-[#1a2e14]'}`}>
                    {value}
                </p>
                {sub && <p className={`text-xs mt-1 ${accent ? 'text-white/60' : 'text-[#556b4a]'}`}>{sub}</p>}
                <p className={`text-[0.68rem] font-bold uppercase tracking-wide mt-1.5
                    ${accent ? 'text-white/65' : 'text-[#556b4a]'}`}>
                    {label}
                </p>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Appointment Detail Modal
// ─────────────────────────────────────────────────────────────────────────────

function AppointmentModal({
    appt,
    onClose,
}: {
    appt: Appointment;
    onClose: () => void;
}) {
    const isPaid    = appt.payment_status === 'paid';
    const isActive  = appt.status === 'approved';
    const isPending = appt.status === 'pending';

    useEffect(() => {
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-[#1a2e14]/40 backdrop-blur-sm" onClick={onClose} />

            {/* Sheet / Modal */}
            <div className="relative w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden
                shadow-[0_32px_80px_rgba(26,46,20,0.28)]"
                style={{ animation: 'ealaga-modal-in 0.3s ease both', maxHeight: '92vh' }}>

                {/* Handle (mobile) */}
                <div className="sm:hidden flex justify-center pt-3 pb-1">
                    <div className="w-10 h-1 rounded-full bg-[#347928]/20" />
                </div>

                {/* Header */}
                <div className="bg-[#347928] px-6 py-5 relative overflow-hidden">
                    <div className="absolute inset-0 pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(circle at 90% 10%, rgba(192,235,166,0.25) 0%, transparent 55%)' }} />
                    <div className="relative z-10 flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <DoctorAvatar doctor={appt.doctor} size="lg" />
                            <div>
                                <p className="font-['Playfair_Display'] font-black text-white text-lg leading-tight">
                                    Dr. {appt.doctor.first_name} {appt.doctor.last_name}
                                </p>
                                <p className="text-white/65 text-xs mt-0.5">{appt.doctor.bio.specialty}</p>
                                <div className="flex items-center gap-1 mt-1">
                                    <Star className="w-3 h-3 fill-[#FCCD2A] text-[#FCCD2A]" />
                                    <span className="text-white text-xs font-bold">{appt.doctor.rating.toFixed(1)}</span>
                                    <span className="text-white/50 text-xs">({appt.doctor.total_reviews} reviews)</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose}
                            className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center
                                hover:bg-white/25 transition-colors flex-shrink-0">
                            <X className="w-4 h-4 text-white" />
                        </button>
                    </div>

                    {/* Status pill */}
                    <div className="relative z-10 flex items-center gap-2 mt-3.5 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border ${statusBadge(appt.status)}`}>
                            {STATUS_ICONS[appt.status]}
                            {STATUS_LABEL[appt.status]}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full
                            ${appt.consultation_type === 'video'
                                ? 'bg-[#347928]/20 text-white border border-white/20'
                                : 'bg-[#FCCD2A]/20 text-[#FCCD2A] border border-[#FCCD2A]/30'}`}>
                            {appt.consultation_type === 'video'
                                ? <><Video className="w-3 h-3" /> Video Call</>
                                : <><MessageCircle className="w-3 h-3" /> Chat</>}
                        </span>
                        {!isPaid && appt.status !== 'cancelled' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full
                                bg-red-500/20 text-red-100 border border-red-300/30">
                                <CreditCard className="w-3 h-3" /> Unpaid
                            </span>
                        )}
                    </div>
                </div>

                {/* Scrollable body */}
                <div className="overflow-y-auto" style={{ maxHeight: 'calc(92vh - 180px)' }}>
                    <div className="px-6 py-5 flex flex-col gap-5">

                        {/* Date & Time */}
                        <div className="bg-[#FFFBE6] rounded-2xl p-4 border border-[#FCCD2A]/30">
                            <p className="text-[0.62rem] text-[#556b4a] font-bold uppercase tracking-wider mb-2.5">
                                Schedule Details
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-[#FCCD2A]/30 flex items-center justify-center flex-shrink-0">
                                        <Calendar className="w-4 h-4 text-[#7a5c00]" />
                                    </div>
                                    <div>
                                        <p className="text-[0.58rem] text-[#556b4a] uppercase tracking-wide font-bold">Date</p>
                                        <p className="text-sm font-bold text-[#1a2e14]">{formatDate(appt.schedule_datetime)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-[#FCCD2A]/30 flex items-center justify-center flex-shrink-0">
                                        <Clock className="w-4 h-4 text-[#7a5c00]" />
                                    </div>
                                    <div>
                                        <p className="text-[0.58rem] text-[#556b4a] uppercase tracking-wide font-bold">Time</p>
                                        <p className="text-sm font-bold text-[#1a2e14]">{formatTime(appt.schedule_datetime)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Doctor info */}
                        <div>
                            <p className="text-[0.62rem] text-[#556b4a] font-bold uppercase tracking-wider mb-2.5">
                                Doctor Information
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Specialty', value: appt.doctor.bio.specialty, icon: <Stethoscope className="w-3.5 h-3.5" /> },
                                    { label: 'Experience', value: `${appt.doctor.bio.experience} years`, icon: <Star className="w-3.5 h-3.5" /> },
                                    { label: 'License No.', value: appt.doctor.bio.license_no, icon: <FileText className="w-3.5 h-3.5" /> },
                                    { label: 'Consultation Fee', value: `₱${appt.doctor.bio.fee}`, icon: <CreditCard className="w-3.5 h-3.5" /> },
                                ].map(row => (
                                    <div key={row.label} className="bg-white rounded-xl border-[1.5px] border-[#347928]/08 p-3">
                                        <div className="flex items-center gap-1.5 mb-1 text-[#347928]">{row.icon}
                                            <span className="text-[0.58rem] font-bold uppercase tracking-wide text-[#556b4a]">{row.label}</span>
                                        </div>
                                        <p className="text-sm font-bold text-[#1a2e14]">{row.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Payment */}
                        <div className={`rounded-2xl p-4 border-[1.5px] ${isPaid
                            ? 'bg-[#C0EBA6]/20 border-[#C0EBA6]'
                            : 'bg-red-50 border-red-200'}`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[0.62rem] font-bold uppercase tracking-wide text-[#556b4a] mb-0.5">
                                        Payment Status
                                    </p>
                                    <p className={`font-bold text-sm ${isPaid ? 'text-[#235119]' : 'text-red-700'}`}>
                                        {isPaid ? '✓ Paid' : '✗ Payment Required'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[0.62rem] font-bold uppercase tracking-wide text-[#556b4a] mb-0.5">Amount</p>
                                    <p className="font-['Playfair_Display'] font-black text-[#347928] text-xl">
                                        ₱{appt.amount?.fee ?? appt.doctor.bio.fee}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Consultation notes */}
                        {appt.consultation_notes && (
                            <div>
                                <p className="text-[0.62rem] text-[#556b4a] font-bold uppercase tracking-wider mb-2">
                                    Consultation Notes
                                </p>
                                <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/10 p-4">
                                    <p className="text-sm text-[#1a2e14] leading-relaxed">{appt.consultation_notes}</p>
                                </div>
                            </div>
                        )}

                        {/* Disclaimer */}
                        {appt.status === 'completed' && (
                            <div className="flex items-start gap-2.5 bg-sky-50 border border-sky-200 rounded-2xl p-3.5">
                                <Info className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                                <p className="text-xs text-sky-800 leading-relaxed">
                                    Consultation summary is for reference only. Always follow your doctor's professional advice.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Action buttons */}
                <div className="px-6 py-4 border-t border-[#347928]/08 flex flex-col gap-2.5">
                    {(isActive || isPending) && !isPaid && (
                        <button className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl
                            bg-[#FCCD2A] text-[#1a2e14] font-bold text-sm
                            hover:opacity-90 transition-opacity shadow-[0_4px_16px_rgba(252,205,42,0.35)]">
                            <CreditCard className="w-4 h-4" />
                            Complete Payment · ₱{appt.amount?.fee ?? appt.doctor.bio.fee}
                        </button>
                    )}
                    {isActive && isPaid && (
                        <Link href={route('patient.consultation')}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl
                                bg-[#347928] text-white font-bold text-sm no-underline
                                hover:bg-[#235119] transition-colors shadow-[0_6px_20px_rgba(52,121,40,0.28)]">
                            {appt.consultation_type === 'video'
                                ? <><Video className="w-4 h-4" /> Join Video Call</>
                                : <><MessageCircle className="w-4 h-4" /> Open Chat</>}
                        </Link>
                    )}
                    {isPending && (
                        <div className="flex gap-2">
                            <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl
                                bg-white border-[1.5px] border-[#C0EBA6] text-[#347928] font-semibold text-sm
                                hover:bg-[#C0EBA6]/20 transition-colors">
                                <RefreshCw className="w-3.5 h-3.5" /> Reschedule
                            </button>
                            <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl
                                bg-white border-[1.5px] border-red-200 text-red-600 font-semibold text-sm
                                hover:bg-red-50 transition-colors">
                                <XCircle className="w-3.5 h-3.5" /> Cancel
                            </button>
                        </div>
                    )}
                    {appt.status === 'completed' && (
                        <div className="flex gap-2">
                            <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl
                                bg-[#347928] text-white font-semibold text-sm
                                hover:bg-[#235119] transition-colors">
                                <Download className="w-3.5 h-3.5" /> Download Summary
                            </button>
                            <Link href={route('patient.consultation')}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl
                                    bg-[#C0EBA6]/40 text-[#235119] font-semibold text-sm no-underline
                                    hover:bg-[#C0EBA6]/60 transition-colors border border-[#C0EBA6]">
                                <RefreshCw className="w-3.5 h-3.5" /> Book Again
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Appointment list card
// ─────────────────────────────────────────────────────────────────────────────

function AppointmentCard({
    appt,
    onClick,
}: {
    appt: Appointment;
    onClick: () => void;
}) {
    const isPaid    = appt.payment_status === 'paid';
    const isActive  = appt.status === 'approved' || appt.status === 'pending';

    return (
        <div onClick={onClick}
            className="appt-card bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-4 sm:p-5 cursor-pointer
                hover:border-[#C0EBA6] hover:-translate-y-0.5 hover:shadow-[0_10px_32px_rgba(52,121,40,0.11)]
                transition-all duration-250 group">
            <div className="flex items-start gap-3.5">
                <DoctorAvatar doctor={appt.doctor} />
                <div className="flex-1 min-w-0">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="min-w-0">
                            <p className="font-bold text-sm text-[#1a2e14] truncate group-hover:text-[#347928] transition-colors">
                                Dr. {appt.doctor.first_name} {appt.doctor.last_name}
                            </p>
                            <p className="text-xs text-[#556b4a] truncate">{appt.doctor.bio.specialty}</p>
                        </div>
                        <span className={`flex-shrink-0 inline-flex items-center gap-1 text-[0.62rem] font-bold px-2 py-0.5 rounded-full border ${statusBadge(appt.status)}`}>
                            {STATUS_ICONS[appt.status]}
                            {STATUS_LABEL[appt.status]}
                        </span>
                    </div>

                    {/* Date / time / type row */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1">
                        <span className="flex items-center gap-1 text-xs text-[#556b4a]">
                            <CalendarDays className="w-3 h-3 flex-shrink-0 text-[#347928]" />
                            {formatDate(appt.schedule_datetime)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-[#556b4a]">
                            <Clock className="w-3 h-3 flex-shrink-0 text-[#347928]" />
                            {formatTime(appt.schedule_datetime)}
                        </span>
                        <span className={`flex items-center gap-1 text-[0.65rem] font-semibold px-2 py-0.5 rounded-full
                            ${appt.consultation_type === 'video'
                                ? 'bg-[#347928]/10 text-[#347928]'
                                : 'bg-[#FCCD2A]/30 text-[#7a5c00]'}`}>
                            {appt.consultation_type === 'video'
                                ? <><Video className="w-2.5 h-2.5" /> Video</>
                                : <><MessageCircle className="w-2.5 h-2.5" /> Chat</>}
                        </span>
                        {!isPaid && appt.status !== 'cancelled' && (
                            <span className="text-[0.62rem] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                                Unpaid ₱{appt.amount?.fee ?? appt.doctor.bio.fee}
                            </span>
                        )}
                        {isActive && (
                            <span className="text-[0.6rem] text-[#347928] font-semibold">
                                {timeFromNow(appt.schedule_datetime)}
                            </span>
                        )}
                    </div>

                    {/* Consultation notes preview */}
                    {appt.consultation_notes && (
                        <p className="mt-2 text-xs text-[#556b4a] line-clamp-1 leading-relaxed">
                            <span className="font-semibold text-[#347928]">Notes:</span> {appt.consultation_notes}
                        </p>
                    )}
                </div>
            </div>

            {/* Action strip for upcoming */}
            {(appt.status === 'approved' || appt.status === 'pending') && (
                <div className="mt-3.5 pt-3.5 border-t border-[#347928]/07 flex gap-2">
                    {!isPaid ? (
                        <button onClick={e => e.stopPropagation()}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl
                                bg-[#FCCD2A] text-[#1a2e14] text-xs font-bold hover:opacity-90 transition-opacity
                                shadow-[0_3px_10px_rgba(252,205,42,0.30)]">
                            <CreditCard className="w-3.5 h-3.5" /> Pay Now · ₱{appt.amount?.fee ?? appt.doctor.bio.fee}
                        </button>
                    ) : (
                        <Link href={route('patient.consultation')}
                            onClick={e => e.stopPropagation()}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl
                                bg-[#347928] text-white text-xs font-bold no-underline
                                hover:bg-[#235119] transition-colors shadow-[0_3px_10px_rgba(52,121,40,0.22)]">
                            {appt.consultation_type === 'video'
                                ? <><Video className="w-3.5 h-3.5" /> Join Video Call</>
                                : <><MessageCircle className="w-3.5 h-3.5" /> Open Chat</>}
                        </Link>
                    )}
                    <button onClick={e => { e.stopPropagation(); }}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl
                            bg-white border-[1.5px] border-[#C0EBA6] text-[#347928] text-xs font-semibold
                            hover:bg-[#C0EBA6]/20 transition-colors">
                        <RefreshCw className="w-3 h-3" />
                        <span className="hidden sm:inline">Reschedule</span>
                    </button>
                    <button onClick={e => { e.stopPropagation(); onClick(); }}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl
                            bg-white border-[1.5px] border-[#347928]/10 text-[#556b4a] text-xs font-semibold
                            hover:border-[#C0EBA6] transition-colors">
                        <Eye className="w-3 h-3" />
                        <span className="hidden sm:inline">Details</span>
                    </button>
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Empty state
// ─────────────────────────────────────────────────────────────────────────────

function EmptyState({ emoji, title, sub, href, cta }: {
    emoji: string; title: string; sub: string; href?: string; cta?: string;
}) {
    return (
        <div className="bg-white rounded-2xl border-[1.5px] border-dashed border-[#347928]/20 p-10 flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-[#C0EBA6]/40 flex items-center justify-center text-3xl">{emoji}</div>
            <div>
                <p className="font-bold text-sm text-[#1a2e14]">{title}</p>
                <p className="text-xs text-[#556b4a] mt-0.5 leading-relaxed max-w-[240px] mx-auto">{sub}</p>
            </div>
            {href && cta && (
                <Link href={href}
                    className="text-xs font-bold text-white bg-[#347928] px-5 py-2.5 rounded-xl
                        hover:bg-[#235119] transition-colors no-underline shadow-[0_4px_12px_rgba(52,121,40,0.22)]
                        flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5" /> {cta}
                </Link>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Recommended doctor chip
// ─────────────────────────────────────────────────────────────────────────────

function RecommendedDoctorCard({ doctor }: { doctor: Doctor }) {
    return (
        <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-4 flex flex-col gap-3
            hover:border-[#C0EBA6] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(52,121,40,0.10)]
            transition-all duration-250">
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
                        <span className="text-xs text-[#556b4a]">· {doctor.bio.experience}yr exp</span>
                    </div>
                </div>
            </div>
            <div className="flex items-center justify-between text-xs border-t border-[#347928]/07 pt-2.5">
                <span className="font-bold text-[#347928]">₱{doctor.bio.fee}<span className="font-normal text-[#556b4a]">/session</span></span>
                {doctor.is_online
                    ? <span className="flex items-center gap-1 text-emerald-600 font-semibold text-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Available
                      </span>
                    : <span className="text-[#556b4a] text-xs">Offline</span>}
            </div>
            <Link href={route('patient.appointments')}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl
                    bg-[#347928] text-white text-xs font-bold no-underline
                    hover:bg-[#235119] transition-colors shadow-[0_4px_12px_rgba(52,121,40,0.20)]">
                <Calendar className="w-3.5 h-3.5" /> Book Appointment
            </Link>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Book Appointment Modal (simplified – actual form handled server-side)
// ─────────────────────────────────────────────────────────────────────────────

function BookModal({ onClose }: { onClose: () => void }) {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [consultType, setConsultType] = useState<'chat' | 'video'>('video');
    const [booking, setBooking] = useState(false);
    const [booked, setBooked] = useState(false);

    const TIME_SLOTS = [
        '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
        '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
    ];

    // Min date = today
    const today = new Date().toISOString().split('T')[0];

    function handleBook() {
        setBooking(true);
        setTimeout(() => { setBooking(false); setBooked(true); }, 1800);
    }

    useEffect(() => {
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center"
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="absolute inset-0 bg-[#1a2e14]/40 backdrop-blur-sm" onClick={onClose} />

            <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden
                shadow-[0_32px_80px_rgba(26,46,20,0.28)]"
                style={{ animation: 'ealaga-modal-in 0.3s ease both' }}>
                {/* Handle */}
                <div className="sm:hidden flex justify-center pt-3 pb-1">
                    <div className="w-10 h-1 rounded-full bg-[#347928]/20" />
                </div>

                {/* Header */}
                <div className="px-6 py-5 flex items-center justify-between border-b border-[#347928]/08">
                    <div>
                        <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-lg">
                            {booked ? 'Appointment Booked!' : 'Book Appointment'}
                        </h2>
                        {!booked && (
                            <p className="text-xs text-[#556b4a] mt-0.5">
                                Step {step} of 3 · {step === 1 ? 'Pick a date' : step === 2 ? 'Choose time & type' : 'Confirm & pay'}
                            </p>
                        )}
                    </div>
                    <button onClick={onClose}
                        className="w-8 h-8 rounded-xl bg-[#347928]/08 flex items-center justify-center hover:bg-[#C0EBA6]/40 transition-colors">
                        <X className="w-4 h-4 text-[#347928]" />
                    </button>
                </div>

                {/* Step progress */}
                {!booked && (
                    <div className="px-6 pt-4 flex gap-2">
                        {[1, 2, 3].map(s => (
                            <div key={s} className={`flex-1 h-1.5 rounded-full transition-all duration-300
                                ${s <= step ? 'bg-[#347928]' : 'bg-[#347928]/12'}`} />
                        ))}
                    </div>
                )}

                <div className="px-6 py-5">
                    {booked ? (
                        /* Success state */
                        <div className="flex flex-col items-center text-center gap-4 py-4">
                            <div className="w-20 h-20 rounded-full bg-[#C0EBA6]/40 flex items-center justify-center text-4xl">
                                ✅
                            </div>
                            <div>
                                <p className="font-['Playfair_Display'] font-black text-[#1a2e14] text-xl">Booked!</p>
                                <p className="text-sm text-[#556b4a] mt-1 leading-relaxed">
                                    Your appointment on {selectedDate} at {selectedTime} has been confirmed.
                                    You'll receive a reminder before your session.
                                </p>
                            </div>
                            <div className="flex gap-2 w-full mt-2">
                                <button onClick={onClose}
                                    className="flex-1 py-2.5 rounded-xl bg-[#347928] text-white text-sm font-bold
                                        hover:bg-[#235119] transition-colors shadow-[0_4px_14px_rgba(52,121,40,0.25)]">
                                    Done
                                </button>
                            </div>
                        </div>
                    ) : step === 1 ? (
                        /* Step 1: Date picker */
                        <div className="flex flex-col gap-4">
                            <div>
                                <label className="text-[0.65rem] text-[#556b4a] font-bold uppercase tracking-wider block mb-2">
                                    Select Date
                                </label>
                                <input
                                    type="date"
                                    min={today}
                                    value={selectedDate}
                                    onChange={e => setSelectedDate(e.target.value)}
                                    className="w-full border-[1.5px] border-[#347928]/15 rounded-xl px-4 py-3 text-sm text-[#1a2e14]
                                        focus:outline-none focus:border-[#347928] focus:ring-2 focus:ring-[#C0EBA6]/30
                                        bg-white transition-colors"
                                />
                            </div>
                            <button
                                disabled={!selectedDate}
                                onClick={() => setStep(2)}
                                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl
                                    bg-[#347928] text-white font-bold text-sm
                                    disabled:opacity-40 disabled:cursor-not-allowed
                                    hover:bg-[#235119] transition-colors shadow-[0_4px_14px_rgba(52,121,40,0.22)]">
                                Continue <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    ) : step === 2 ? (
                        /* Step 2: Time slot + consultation type */
                        <div className="flex flex-col gap-4">
                            <div>
                                <label className="text-[0.65rem] text-[#556b4a] font-bold uppercase tracking-wider block mb-2">
                                    Select Time Slot
                                </label>
                                <div className="grid grid-cols-4 gap-2">
                                    {TIME_SLOTS.map(t => (
                                        <button key={t}
                                            onClick={() => setSelectedTime(t)}
                                            className={`py-2 rounded-xl text-xs font-semibold border-[1.5px] transition-all
                                                ${selectedTime === t
                                                    ? 'bg-[#347928] text-white border-[#347928] shadow-[0_4px_12px_rgba(52,121,40,0.22)]'
                                                    : 'bg-white text-[#1a2e14] border-[#347928]/15 hover:border-[#C0EBA6]'}`}>
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="text-[0.65rem] text-[#556b4a] font-bold uppercase tracking-wider block mb-2">
                                    Consultation Type
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {(['video', 'chat'] as const).map(type => (
                                        <button key={type}
                                            onClick={() => setConsultType(type)}
                                            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold
                                                border-[1.5px] transition-all
                                                ${consultType === type
                                                    ? 'bg-[#347928] text-white border-[#347928] shadow-[0_4px_12px_rgba(52,121,40,0.22)]'
                                                    : 'bg-white text-[#1a2e14] border-[#347928]/15 hover:border-[#C0EBA6]'}`}>
                                            {type === 'video' ? <Video className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
                                            {type === 'video' ? 'Video Call' : 'Chat'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setStep(1)}
                                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border-[1.5px]
                                        border-[#347928]/15 text-[#556b4a] text-sm font-semibold hover:border-[#C0EBA6] transition-colors">
                                    <ChevronLeft className="w-4 h-4" /> Back
                                </button>
                                <button
                                    disabled={!selectedTime}
                                    onClick={() => setStep(3)}
                                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
                                        bg-[#347928] text-white font-bold text-sm
                                        disabled:opacity-40 disabled:cursor-not-allowed
                                        hover:bg-[#235119] transition-colors">
                                    Continue <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ) : (
                        /* Step 3: Confirm */
                        <div className="flex flex-col gap-4">
                            <div className="bg-[#FFFBE6] rounded-2xl p-4 border border-[#FCCD2A]/30">
                                <p className="text-[0.62rem] text-[#556b4a] font-bold uppercase tracking-wider mb-3">
                                    Booking Summary
                                </p>
                                <div className="flex flex-col gap-2.5">
                                    {[
                                        { label: 'Date', value: formatDate(selectedDate), icon: <Calendar className="w-3.5 h-3.5" /> },
                                        { label: 'Time', value: selectedTime, icon: <Clock className="w-3.5 h-3.5" /> },
                                        { label: 'Type', value: consultType === 'video' ? 'Video Call' : 'Chat', icon: consultType === 'video' ? <Video className="w-3.5 h-3.5" /> : <MessageCircle className="w-3.5 h-3.5" /> },
                                    ].map(row => (
                                        <div key={row.label} className="flex items-center justify-between">
                                            <span className="flex items-center gap-1.5 text-xs text-[#556b4a]">
                                                <span className="text-[#347928]">{row.icon}</span>
                                                {row.label}
                                            </span>
                                            <span className="text-xs font-bold text-[#1a2e14]">{row.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl p-3">
                                <Info className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <p className="text-xs text-amber-800 leading-relaxed">
                                    Payment of <strong>₱200.00</strong> is required to confirm this booking.
                                    You'll be redirected to the payment page.
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setStep(2)}
                                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border-[1.5px]
                                        border-[#347928]/15 text-[#556b4a] text-sm font-semibold hover:border-[#C0EBA6] transition-colors">
                                    <ChevronLeft className="w-4 h-4" /> Back
                                </button>
                                <button onClick={handleBook} disabled={booking}
                                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
                                        bg-[#FCCD2A] text-[#1a2e14] font-bold text-sm
                                        hover:opacity-90 transition-opacity shadow-[0_4px_14px_rgba(252,205,42,0.32)]
                                        disabled:opacity-60">
                                    {booking ? (
                                        <>
                                            <span className="w-3.5 h-3.5 border-2 border-[#1a2e14]/30 border-t-[#1a2e14] rounded-full animate-spin" />
                                            Processing…
                                        </>
                                    ) : (
                                        <><CreditCard className="w-4 h-4" /> Confirm & Pay</>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APPOINTMENTS CONTENT
// ─────────────────────────────────────────────────────────────────────────────

function AppointmentsContent({
    appointments,
    stats,
    recommendedDoctors,
}: {
    appointments: Appointment[];
    stats: AppointmentStats;
    recommendedDoctors: Doctor[];
}) {
    const [filterTab, setFilterTab]       = useState<FilterTab>('all');
    const [search, setSearch]             = useState('');
    const [sort, setSort]                 = useState<SortKey>('date_desc');
    const [showSortMenu, setShowSortMenu] = useState(false);
    const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
    const [showBookModal, setShowBookModal] = useState(false);
    const [sectionLoading, setSectionLoading] = useState(false);
    const sortRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const h = (e: MouseEvent) => {
            if (sortRef.current && !sortRef.current.contains(e.target as Node)) setShowSortMenu(false);
        };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, []);

    function handleFilterChange(tab: FilterTab) {
        setSectionLoading(true);
        setFilterTab(tab);
        setTimeout(() => setSectionLoading(false), 500);
    }

    // Filter
    const filtered = appointments.filter(a => {
        const matchSearch =
            search === '' ||
            `${a.doctor.first_name} ${a.doctor.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
            a.doctor.bio.specialty.toLowerCase().includes(search.toLowerCase());

        const matchTab =
            filterTab === 'all' ? true :
            filterTab === 'upcoming' ? (a.status === 'approved' && new Date(a.schedule_datetime) > new Date()) :
            a.status === filterTab;

        return matchSearch && matchTab;
    });

    // Sort
    const sorted = [...filtered].sort((a, b) => {
        if (sort === 'date_desc') return new Date(b.schedule_datetime).getTime() - new Date(a.schedule_datetime).getTime();
        if (sort === 'date_asc')  return new Date(a.schedule_datetime).getTime() - new Date(b.schedule_datetime).getTime();
        if (sort === 'status')    return a.status.localeCompare(b.status);
        if (sort === 'doctor')    return a.doctor.last_name.localeCompare(b.doctor.last_name);
        return 0;
    });

    const SORT_OPTIONS: { key: SortKey; label: string }[] = [
        { key: 'date_desc', label: 'Newest First' },
        { key: 'date_asc',  label: 'Oldest First' },
        { key: 'status',    label: 'By Status' },
        { key: 'doctor',    label: 'By Doctor' },
    ];

    const tabCounts: Record<FilterTab, number> = {
        all:       appointments.length,
        upcoming:  appointments.filter(a => a.status === 'approved' && new Date(a.schedule_datetime) > new Date()).length,
        pending:   appointments.filter(a => a.status === 'pending').length,
        completed: appointments.filter(a => a.status === 'completed').length,
        cancelled: appointments.filter(a => a.status === 'cancelled').length,
    };

    return (
        <>
            <div className="flex flex-col gap-6 pb-6" style={{ animation: 'ealaga-up 0.4s ease both' }}>

                {/* ── Page header with CTA ── */}
                <div className="relative rounded-3xl overflow-hidden bg-[#347928] px-6 py-7
                    shadow-[0_12px_40px_rgba(52,121,40,0.24)]">
                    <div className="absolute inset-0 pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(circle at 85% 20%, rgba(192,235,166,0.20) 0%, transparent 55%), radial-gradient(circle at 10% 85%, rgba(252,205,42,0.12) 0%, transparent 45%)' }} />
                    <div className="absolute bottom-0 right-6 w-36 h-36 opacity-[0.15] pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1.5px, transparent 1.5px)', backgroundSize: '14px 14px' }} />
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-[#FCCD2A] text-[#1a2e14]
                                text-[0.65rem] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
                                <span className="w-1.5 h-1.5 bg-[#1a2e14] rounded-full" />
                                Appointments & History
                            </div>
                            <h1 className="font-['Playfair_Display'] font-black text-white leading-tight"
                                style={{ fontSize: 'clamp(1.3rem,2.5vw,1.8rem)' }}>
                                Your Medical Schedule
                            </h1>
                            <p className="text-white/65 text-sm leading-relaxed mt-1 max-w-lg">
                                {stats.upcomingCount > 0
                                    ? `${stats.upcomingCount} upcoming appointment${stats.upcomingCount > 1 ? 's' : ''}. Stay on top of your healthcare.`
                                    : 'Book your next consultation with a licensed healthcare professional.'}
                            </p>
                        </div>
                        <button onClick={() => setShowBookModal(true)}
                            className="flex-shrink-0 flex items-center gap-2 bg-[#FCCD2A] text-[#1a2e14]
                                font-bold text-sm px-5 py-3 rounded-2xl
                                hover:shadow-[0_8px_24px_rgba(252,205,42,0.40)] hover:opacity-95
                                transition-all shadow-[0_4px_16px_rgba(252,205,42,0.32)] sm:self-auto self-start">
                            <Plus className="w-4 h-4" /> Book Appointment
                        </button>
                    </div>
                </div>

                {/* ── Stats row ── */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <StatCard icon={<CalendarDays className="w-5 h-5" />} label="Total Appointments" value={stats.totalAppointments} sub="All time" accent />
                    <StatCard icon={<CheckCircle2 className="w-5 h-5" />} label="Upcoming"           value={stats.upcomingCount}       sub="Confirmed" />
                    <StatCard icon={<CheckCheck   className="w-5 h-5" />} label="Completed"          value={stats.completedCount}      sub="Sessions" />
                    <StatCard icon={<CreditCard   className="w-5 h-5" />} label="Total Spent"        value={`₱${stats.totalSpent.toLocaleString()}`} sub="On consultations" />
                </div>

                {/* ── Pending payment alert ── */}
                {stats.pendingPayments > 0 && (
                    <div className="flex items-center gap-3 bg-amber-50 border-[1.5px] border-amber-200 rounded-2xl px-4 py-3">
                        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                        <p className="text-sm text-amber-800 flex-1 font-medium">
                            You have <strong>{stats.pendingPayments} unpaid appointment{stats.pendingPayments > 1 ? 's' : ''}</strong>.
                            Complete payment to confirm your session.
                        </p>
                        <button className="text-xs font-bold text-amber-700 bg-amber-100 border border-amber-200
                            px-3 py-1.5 rounded-xl hover:bg-amber-200 transition-colors flex-shrink-0">
                            Pay Now
                        </button>
                    </div>
                )}

                {/* ── Main two-col layout ── */}
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">

                    {/* Left – appointment list */}
                    <div className="flex flex-col gap-4">

                        {/* Filter tabs */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide"
                            style={{ scrollbarWidth: 'none' }}>
                            {FILTER_TABS.map(tab => (
                                <button key={tab.id}
                                    onClick={() => handleFilterChange(tab.id)}
                                    className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold
                                        border-[1.5px] transition-all duration-200
                                        ${filterTab === tab.id
                                            ? 'bg-[#347928] text-white border-[#347928] shadow-[0_4px_12px_rgba(52,121,40,0.22)]'
                                            : 'bg-white text-[#556b4a] border-[#347928]/10 hover:border-[#C0EBA6] hover:text-[#347928]'}`}>
                                    {tab.label}
                                    <span className={`text-[0.58rem] px-1.5 py-0.5 rounded-full font-extrabold
                                        ${filterTab === tab.id ? 'bg-white/20 text-white' : 'bg-[#347928]/08 text-[#347928]'}`}>
                                        {tabCounts[tab.id]}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Search + sort row */}
                        <div className="flex gap-2">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#556b4a]" />
                                <input
                                    type="text"
                                    placeholder="Search by doctor or specialty…"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2.5 bg-white border-[1.5px] border-[#347928]/10 rounded-xl
                                        text-sm placeholder:text-[#556b4a]/50 text-[#1a2e14]
                                        focus:outline-none focus:border-[#347928] focus:ring-2 focus:ring-[#C0EBA6]/30
                                        transition-colors shadow-[0_2px_8px_rgba(52,121,40,0.04)]"
                                />
                                {search && (
                                    <button onClick={() => setSearch('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#556b4a] hover:text-[#1a2e14]">
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                            <div ref={sortRef} className="relative">
                                <button onClick={() => setShowSortMenu(o => !o)}
                                    className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white border-[1.5px] border-[#347928]/10 rounded-xl
                                        text-xs font-semibold text-[#556b4a] hover:border-[#C0EBA6] hover:text-[#347928]
                                        transition-colors shadow-[0_2px_8px_rgba(52,121,40,0.04)]">
                                    <Filter className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Sort</span>
                                    <ChevronDown className={`w-3 h-3 transition-transform ${showSortMenu ? 'rotate-180' : ''}`} />
                                </button>
                                {showSortMenu && (
                                    <div className="absolute right-0 top-full mt-2 w-44 bg-white border-[1.5px] border-[#347928]/10
                                        rounded-2xl shadow-[0_12px_40px_rgba(52,121,40,0.14)] z-50 overflow-hidden py-1.5">
                                        {SORT_OPTIONS.map(opt => (
                                            <button key={opt.key}
                                                onClick={() => { setSort(opt.key); setShowSortMenu(false); }}
                                                className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold
                                                    transition-colors hover:bg-[#FFFBE6] text-left
                                                    ${sort === opt.key ? 'text-[#347928]' : 'text-[#1a2e14]'}`}>
                                                {opt.label}
                                                {sort === opt.key && <CheckCircle2 className="w-3.5 h-3.5 text-[#347928]" />}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Result count */}
                        <div className="flex items-center justify-between">
                            <p className="text-xs text-[#556b4a] font-medium">
                                {sorted.length} appointment{sorted.length !== 1 ? 's' : ''} found
                                {search && <span className="text-[#347928]"> · "{search}"</span>}
                            </p>
                        </div>

                        {/* List or skeleton */}
                        {sectionLoading ? (
                            <div className="flex flex-col gap-3">
                                {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
                            </div>
                        ) : sorted.length > 0 ? (
                            <div className="flex flex-col gap-3">
                                {sorted.map(appt => (
                                    <AppointmentCard
                                        key={appt.id}
                                        appt={appt}
                                        onClick={() => setSelectedAppt(appt)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                emoji="📅"
                                title={search ? 'No matching appointments' : 'No appointments yet'}
                                sub={search
                                    ? `We couldn't find appointments matching "${search}". Try a different name.`
                                    : 'Book a consultation with a licensed doctor to get started.'}
                                href={!search ? route('patient.consultation') : undefined}
                                cta={!search ? 'Book Now' : undefined}
                            />
                        )}
                    </div>

                    {/* Right sidebar – recommendations & quick book */}
                    <div className="flex flex-col gap-5">
                        {/* Quick booking CTA */}
                        <div className="bg-[#347928] rounded-2xl p-5 relative overflow-hidden">
                            <div className="absolute inset-0 pointer-events-none"
                                style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(192,235,166,0.25) 0%, transparent 60%)' }} />
                            <div className="relative z-10">
                                <div className="w-10 h-10 bg-[#FCCD2A] rounded-xl flex items-center justify-center mb-3">
                                    <Plus className="w-5 h-5 text-[#1a2e14]" />
                                </div>
                                <p className="font-['Playfair_Display'] font-black text-white text-base leading-tight mb-1">
                                    New Appointment
                                </p>
                                <p className="text-white/60 text-xs leading-relaxed mb-3.5">
                                    Schedule a consultation with any available doctor.
                                </p>
                                <button onClick={() => setShowBookModal(true)}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                                        bg-[#FCCD2A] text-[#1a2e14] font-bold text-sm
                                        hover:opacity-90 transition-opacity shadow-[0_4px_14px_rgba(252,205,42,0.35)]">
                                    <Calendar className="w-4 h-4" /> Book Now
                                </button>
                            </div>
                        </div>

                        {/* Consultation reminder */}
                        {stats.upcomingCount > 0 && (
                            <div className="bg-[#C0EBA6]/30 rounded-2xl border border-[#C0EBA6] p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Bell className="w-4 h-4 text-[#347928]" />
                                    <p className="text-xs font-bold text-[#235119] uppercase tracking-wide">Reminder</p>
                                </div>
                                <p className="text-sm font-bold text-[#1a2e14] mb-1">
                                    {stats.upcomingCount} upcoming session{stats.upcomingCount > 1 ? 's' : ''}
                                </p>
                                <p className="text-xs text-[#556b4a] leading-relaxed">
                                    Check in 10 minutes early for your video or chat session.
                                </p>
                            </div>
                        )}

                        {/* Recommended doctors */}
                        {recommendedDoctors.length > 0 && (
                            <div>
                                <SectionLabel>Recommended for You</SectionLabel>
                                <div className="mt-2 flex flex-col gap-3">
                                    {recommendedDoctors.slice(0, 3).map(d => (
                                        <RecommendedDoctorCard key={d.id} doctor={d} />
                                    ))}
                                </div>
                                <Link href={route('patient.consultation')}
                                    className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#347928]
                                        font-semibold hover:text-[#235119] transition-colors no-underline">
                                    See all doctors <ArrowRight className="w-3 h-3" />
                                </Link>
                            </div>
                        )}

                        {/* Doctor info blurb */}
                        <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-4">
                            <div className="flex items-center gap-2.5 mb-3">
                                <div className="w-9 h-9 rounded-xl bg-[#C0EBA6]/40 flex items-center justify-center text-lg flex-shrink-0">
                                    💡
                                </div>
                                <p className="font-bold text-sm text-[#1a2e14]">eAlaga Tip</p>
                            </div>
                            <p className="text-xs text-[#556b4a] leading-relaxed">
                                Book consultations at least 24 hours in advance to ensure your preferred doctor is available. Emergency consultations can be booked as soon as possible.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {selectedAppt && (
                <AppointmentModal appt={selectedAppt} onClose={() => setSelectedAppt(null)} />
            )}
            {showBookModal && (
                <BookModal onClose={() => setShowBookModal(false)} />
            )}
        </>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export default function Appointments() {
    const {
        auth,
        appointments    = [],
        stats = {
            totalAppointments: 0, upcomingCount: 0, completedCount: 0,
            cancelledCount: 0, pendingPayments: 0, totalSpent: 0,
        },
        notifications       = 0,
        recommendedDoctors  = [],
    } = usePage<PageProps>().props;

    const user = auth.user;

    // ── Initial page load ────────────────────────────────────────────────────
    const [booting, setBooting] = useState(true);
    useEffect(() => {
        const t = setTimeout(() => setBooting(false), 1600);
        return () => clearTimeout(t);
    }, []);

    const activeTab: TabId = 'appointments';

    if (booting) return <LoadingScreen />;

    const contentProps = { appointments, stats, recommendedDoctors };

    return (
        <>
            <Head title="Appointments – eAlaga" />
            <style>{CSS}</style>

            {/* ══════════════════════════════════════════════════════════════
                DESKTOP  (md and above)
            ══════════════════════════════════════════════════════════════ */}
            <div className="hidden md:flex flex-col min-h-screen bg-[#FFFBE6]">

                {/* Desktop top nav */}
                <header className="fixed top-0 left-0 right-0 z-40
                    flex items-center justify-between px-6 lg:px-10 py-3
                    bg-[#FFFBE6]/96 backdrop-blur-lg
                    border-b-[1.5px] border-[#347928]/10
                    shadow-[0_4px_24px_rgba(52,121,40,0.07)]">

                    {/* Logo */}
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

                    {/* Desktop nav items */}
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

                    {/* Right controls */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <NotifBell count={notifications} />
                        <ProfileMenu user={user} />
                    </div>
                </header>

                {/* Desktop main content */}
                <main className="mt-[65px] flex-1 px-6 lg:px-10 xl:px-16 py-7 max-w-[1400px] mx-auto w-full">
                    <AppointmentsContent {...contentProps} />
                </main>

                {/* Desktop footer */}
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
                    {/* Logo */}
                    <Link href={route('patient.dashboard')} className="flex items-center gap-2 no-underline">
                        <div className="w-8 h-8 bg-[#347928] rounded-lg flex items-center justify-center
                            shadow-[0_3px_10px_rgba(52,121,40,0.25)]">
                            <Stethoscope className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-['Playfair_Display'] font-black text-[1.1rem] text-[#347928] tracking-tight">
                            eAlaga
                        </span>
                    </Link>
                    {/* Right */}
                    <div className="flex items-center gap-2">
                        <NotifBell count={notifications} />
                        <ProfileMenu user={user} />
                    </div>
                </header>

                {/* Mobile sub-header */}
                <div className="fixed top-[57px] left-0 right-0 z-30
                    bg-[#FFFBE6]/95 backdrop-blur-sm border-b border-[#347928]/06
                    px-4 pt-2.5 pb-2">
                    <div className="flex items-center justify-between">
                        <h1 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-lg">
                            Appointments
                        </h1>
                        {stats.upcomingCount > 0 && (
                            <div className="flex items-center gap-1 bg-[#FCCD2A]/30 text-[#7a5c00]
                                text-[0.65rem] font-bold px-2.5 py-1 rounded-full border border-[#FCCD2A]/50">
                                <CalendarDays className="w-3 h-3" />
                                {stats.upcomingCount} upcoming
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile scrollable main */}
                <main className="flex-1 px-4 pt-[108px] pb-[76px] overflow-y-auto">
                    <AppointmentsContent {...contentProps} />
                </main>

                {/* Mobile bottom nav bar */}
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