/**
 * eAlaga – Patient Dashboard
 * File: resources/js/pages/patient/dashboard.tsx
 *
 * Routing (routes used from existing dashboard.tsx):
 *   route('patient.consultation')
 *   route('patient.symptom-checker')
 *   route('patient.health-information')
 *   route('patient.appointments')
 *   route('logout')  → POST via router.post()
 *
 * Layout: PatientLayout (wraps desktop top-nav + mobile bottom-nav)
 * Props injected by Laravel controller via Inertia::render()
 */

import { useState, useEffect, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, MessageSquare, CalendarDays, Activity,
    BookOpen, LogOut, Bell, ChevronRight, Clock, Star,
    Stethoscope, CheckCircle2, User, ArrowRight,
    Heart, Pill, Wind, ChevronDown, X,
    Video, MessageCircle, AlertTriangle, TrendingUp,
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
}

interface SymptomCheck {
    id: number;
    symptoms: string[];
    suggested_conditions: Array<{ name: string; likelihood: number }>;
    advice: string;
    severity: 'low' | 'medium' | 'high';
    created_at: string;
}

interface HealthInfo {
    id: number;
    title: string;
    category: 'illness' | 'prevention' | 'remedy';
    content: string;
    metadata?: { tags?: string[]; severity?: string };
}

interface DashboardStats {
    totalConsultations: number;
    upcomingCount: number;
    completedCount: number;
    symptomChecks: number;
    pendingPayments: number;
}

interface PageProps {
    auth: { user: AuthUser };
    upcomingAppointments: Appointment[];
    recentAppointments: Appointment[];
    recentSymptomChecks: SymptomCheck[];
    availableDoctors: Doctor[];
    recentHealthInfo: HealthInfo[];
    stats: DashboardStats;
    notifications: number;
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
function timeFromNow(dt: string): string {
    const diff = new Date(dt).getTime() - Date.now();
    const days = Math.floor(diff / 86_400_000);
    if (days < 0) return formatDate(dt);
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    if (days < 7) return `In ${days} days`;
    return formatDate(dt);
}
function severityBadge(s: 'low' | 'medium' | 'high') {
    return {
        low:    'text-emerald-700 bg-emerald-50 border-emerald-200',
        medium: 'text-amber-700   bg-amber-50   border-amber-200',
        high:   'text-red-700     bg-red-50     border-red-200',
    }[s];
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
const CAT_STYLE: Record<HealthInfo['category'], string> = {
    illness:    'bg-red-50    text-red-700   border-red-200',
    prevention: 'bg-sky-50    text-sky-700   border-sky-200',
    remedy:     'bg-purple-50 text-purple-700 border-purple-200',
};
const CAT_ICON: Record<HealthInfo['category'], string> = {
    illness: '🦠', prevention: '🛡️', remedy: '🌿',
};

// ─────────────────────────────────────────────────────────────────────────────
// Nav definition
// ─────────────────────────────────────────────────────────────────────────────

type TabId = 'dashboard' | 'consultations' | 'appointments' | 'symptom-checker' | 'health-info';

const NAV: Array<{ id: TabId; label: string; mobileLabel: string; icon: React.ReactNode; route: string }> = [
    { id: 'dashboard',       label: 'Dashboard',       mobileLabel: 'Home',      icon: <LayoutDashboard className="w-[18px] h-[18px]" />, route: 'patient.dashboard' },
    { id: 'consultations',   label: 'Consultations',   mobileLabel: 'Consult',   icon: <MessageSquare   className="w-[18px] h-[18px]" />, route: 'patient.consultation' },
    { id: 'appointments',    label: 'Appointments',    mobileLabel: 'Schedule',  icon: <CalendarDays    className="w-[18px] h-[18px]" />, route: 'patient.appointments' },
    { id: 'symptom-checker', label: 'Symptom Checker', mobileLabel: 'Symptoms',  icon: <Activity        className="w-[18px] h-[18px]" />, route: 'patient.symptom-checker' },
    { id: 'health-info',     label: 'Health Info',     mobileLabel: 'Health',    icon: <BookOpen        className="w-[18px] h-[18px]" />, route: 'patient.health-information' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Loading Screen  (full-page, shown on initial mount)
// ─────────────────────────────────────────────────────────────────────────────

function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#FFFBE6]"
            aria-label="Loading eAlaga dashboard">
            {/* Pulsing ring */}
            <div style={{ animation: 'ealaga-ring 2s ease-in-out infinite', background: 'rgba(192,235,166,0.35)'}}
                className="w-32 h-32 rounded-full flex items-center justify-center">
                <div className="w-[84px] h-[84px] rounded-[22px] bg-[#347928] flex items-center justify-center relative overflow-hidden shadow-[0_12px_40px_rgba(52,121,40,0.35)]">
                    {/* Shimmer sweep */}
                    <div style={{ animation: 'ealaga-sweep 2.4s linear infinite', background: 'conic-gradient(from 0deg, transparent 0%, rgba(255,251,230,0.8) 50%, transparent 100%)' }}
                        className="absolute inset-0 opacity-20" />
                    <Stethoscope className="w-10 h-10 text-white relative z-10" />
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
                <p className="text-[#556b4a] text-sm font-medium">Loading your dashboard…</p>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section-level skeleton  (used while navigating between tabs)
// ─────────────────────────────────────────────────────────────────────────────

function SectionLoader() {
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
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Inline skeleton box
// ─────────────────────────────────────────────────────────────────────────────

function Skel({ className = '' }: { className?: string }) {
    return <div className={`rounded-xl animate-pulse bg-[#347928]/7 ${className}`}
        style={{ background: 'rgba(52,121,40,0.07)' }} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// Section label  (matches landing page pattern)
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
// Stat card
// ─────────────────────────────────────────────────────────────────────────────

function StatCard({
    icon, label, value, sub, accent = false, loading = false,
}: {
    icon: React.ReactNode; label: string; value: string | number;
    sub?: string; accent?: boolean; loading?: boolean;
}) {
    return (
        <div className={`rounded-2xl p-5 border-[1.5px] flex flex-col gap-3.5 group
            hover:-translate-y-0.5 transition-all duration-300
            ${accent
                ? 'bg-[#347928] border-[#347928] shadow-[0_8px_28px_rgba(52,121,40,0.24)]'
                : 'bg-white border-[#347928]/10 shadow-[0_2px_10px_rgba(52,121,40,0.05)] hover:shadow-[0_10px_30px_rgba(52,121,40,0.10)] hover:border-[#C0EBA6]'
            }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                ${accent ? 'bg-white/15' : 'bg-[#C0EBA6]/50'}`}>
                <span className={accent ? 'text-white' : 'text-[#347928]'}>{icon}</span>
            </div>
            {loading ? (
                <><Skel className="h-7 w-16" /><Skel className="h-3 w-24 mt-1" /></>
            ) : (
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
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Quick action button  (3 variants)
// ─────────────────────────────────────────────────────────────────────────────

function QuickAction({
    icon, label, sub, color, href, onClick,
}: {
    icon: React.ReactNode; label: string; sub: string;
    color: 'green' | 'yellow' | 'light'; href?: string; onClick?: () => void;
}) {
    const base = 'w-full flex items-center gap-4 rounded-2xl p-4 text-left transition-all duration-250 hover:-translate-y-0.5 active:scale-[0.98]';
    const variants = {
        green:  `${base} bg-[#347928] text-white shadow-[0_6px_22px_rgba(52,121,40,0.28)] hover:bg-[#235119] hover:shadow-[0_12px_32px_rgba(52,121,40,0.38)]`,
        yellow: `${base} bg-[#FCCD2A] text-[#1a2e14] shadow-[0_6px_18px_rgba(252,205,42,0.30)] hover:shadow-[0_12px_28px_rgba(252,205,42,0.45)]`,
        light:  `${base} bg-white text-[#1a2e14] border-[1.5px] border-[#347928]/12 shadow-[0_2px_10px_rgba(52,121,40,0.05)] hover:border-[#C0EBA6] hover:shadow-[0_8px_24px_rgba(52,121,40,0.10)]`,
    };
    const iconBg = {
        green: 'bg-white/15', yellow: 'bg-[#1a2e14]/10', light: 'bg-[#C0EBA6]/40',
    };
    const muted = {
        green: 'text-white/60', yellow: 'text-[#1a2e14]/55', light: 'text-[#556b4a]',
    };
    const chevron = { green: 'text-white/40', yellow: 'opacity-40', light: 'opacity-30' };

    const inner = (
        <>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg[color]}`}>
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <p className="font-bold text-sm leading-tight">{label}</p>
                <p className={`text-xs mt-0.5 leading-tight truncate ${muted[color]}`}>{sub}</p>
            </div>
            <ChevronRight className={`w-4 h-4 flex-shrink-0 ${chevron[color]}`} />
        </>
    );

    if (href) {
        return <Link href={href} className={variants[color]}>{inner}</Link>;
    }
    return <button onClick={onClick} className={variants[color]}>{inner}</button>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Doctor avatar
// ─────────────────────────────────────────────────────────────────────────────

function DoctorAvatar({ doctor, size = 'md' }: { doctor: Doctor; size?: 'sm' | 'md' | 'lg' }) {
    const sz = { sm: 'w-8 h-8 text-base', md: 'w-10 h-10 text-lg', lg: 'w-14 h-14 text-2xl' }[size];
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
// Appointment card
// ─────────────────────────────────────────────────────────────────────────────

function AppointmentCard({ appt }: { appt: Appointment }) {
    return (
        <Link href={route('patient.appointments')}
            className="flex items-start gap-3.5 bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-4
                hover:border-[#C0EBA6] hover:shadow-[0_6px_24px_rgba(52,121,40,0.09)]
                transition-all duration-250 no-underline group">
            <DoctorAvatar doctor={appt.doctor} />
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="min-w-0">
                        <p className="font-bold text-sm text-[#1a2e14] truncate group-hover:text-[#347928] transition-colors">
                            Dr. {appt.doctor.first_name} {appt.doctor.last_name}
                        </p>
                        <p className="text-xs text-[#556b4a] truncate">{appt.doctor.bio.specialty}</p>
                    </div>
                    <span className={`flex-shrink-0 text-[0.62rem] font-bold px-2 py-0.5 rounded-full border ${statusBadge(appt.status)}`}>
                        {STATUS_LABEL[appt.status]}
                    </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="flex items-center gap-1 text-xs text-[#556b4a]">
                        <CalendarDays className="w-3 h-3 flex-shrink-0" />
                        {timeFromNow(appt.schedule_datetime)}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-[#556b4a]">
                        <Clock className="w-3 h-3 flex-shrink-0" />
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
                    {appt.payment_status === 'unpaid' && appt.status !== 'cancelled' && (
                        <span className="text-[0.62rem] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                            Unpaid ₱{appt.amount?.fee}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Doctor card  (available online)
// ─────────────────────────────────────────────────────────────────────────────

function DoctorCard({ doctor }: { doctor: Doctor }) {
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
            <div className="flex items-center justify-between pt-2 border-t border-[#347928]/07 text-xs">
                <span className="font-bold text-[#347928]">₱{doctor.bio.fee}<span className="font-normal text-[#556b4a]">/session</span></span>
                {doctor.is_online
                    ? <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Available Now
                      </span>
                    : <span className="text-[#556b4a]">Offline</span>}
            </div>
            <div className="flex gap-2">
                <Link href={route('patient.consultation')}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#347928] text-white
                        text-xs font-bold hover:bg-[#235119] transition-colors shadow-[0_4px_12px_rgba(52,121,40,0.22)]
                        no-underline">
                    <MessageCircle className="w-3.5 h-3.5" /> Chat Now
                </Link>
                <Link href={route('patient.appointments')}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#FCCD2A]
                        text-[#1a2e14] text-xs font-bold hover:opacity-90 transition-opacity
                        shadow-[0_4px_12px_rgba(252,205,42,0.28)] no-underline">
                    <CalendarDays className="w-3.5 h-3.5" /> Schedule
                </Link>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Symptom check card
// ─────────────────────────────────────────────────────────────────────────────

function SymptomCard({ check }: { check: SymptomCheck }) {
    const top = check.suggested_conditions[0];
    return (
        <Link href={route('patient.symptom-checker')}
            className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-4
                hover:border-[#C0EBA6] hover:shadow-[0_6px_24px_rgba(52,121,40,0.09)]
                transition-all duration-250 block no-underline">
            <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex flex-wrap gap-1 flex-1">
                    {check.symptoms.slice(0, 3).map(s => (
                        <span key={s} className="text-[0.62rem] bg-[#C0EBA6]/40 text-[#235119] px-2 py-0.5 rounded-full font-medium capitalize">
                            {s}
                        </span>
                    ))}
                    {check.symptoms.length > 3 && (
                        <span className="text-[0.62rem] bg-[#347928]/10 text-[#347928] px-2 py-0.5 rounded-full">
                            +{check.symptoms.length - 3}
                        </span>
                    )}
                </div>
                <span className={`flex-shrink-0 text-[0.62rem] font-bold px-2 py-0.5 rounded-full border capitalize ${severityBadge(check.severity)}`}>
                    {check.severity} risk
                </span>
            </div>
            {top && (
                <p className="text-sm font-bold text-[#1a2e14] leading-tight">
                    {top.name}
                    <span className="ml-1.5 text-xs font-normal text-[#556b4a]">
                        ({Math.round(top.likelihood * 100)}% likely)
                    </span>
                </p>
            )}
            <p className="text-xs text-[#556b4a] mt-1 leading-relaxed line-clamp-2">{check.advice}</p>
            <p className="text-[0.62rem] text-[#556b4a]/55 mt-2">{formatDate(check.created_at)}</p>
        </Link>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Health info card
// ─────────────────────────────────────────────────────────────────────────────

function HealthCard({ info }: { info: HealthInfo }) {
    return (
        <Link href={route('patient.health-information')}
            className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-4
                hover:border-[#C0EBA6] hover:shadow-[0_6px_24px_rgba(52,121,40,0.09)]
                transition-all duration-250 block no-underline">
            <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0
                    ${info.category === 'illness' ? 'bg-red-50' : info.category === 'prevention' ? 'bg-sky-50' : 'bg-purple-50'}`}>
                    {CAT_ICON[info.category]}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[0.6rem] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border capitalize ${CAT_STYLE[info.category]}`}>
                            {info.category}
                        </span>
                    </div>
                    <p className="font-bold text-sm text-[#1a2e14] leading-tight line-clamp-2">{info.title}</p>
                    <p className="text-xs text-[#556b4a] mt-1 leading-relaxed line-clamp-2">{info.content}</p>
                </div>
            </div>
        </Link>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Empty state
// ─────────────────────────────────────────────────────────────────────────────

function EmptyState({ emoji, title, sub, href, cta }: {
    emoji: string; title: string; sub: string; href?: string; cta?: string;
}) {
    return (
        <div className="bg-white rounded-2xl border-[1.5px] border-dashed border-[#347928]/20 p-8 flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#C0EBA6]/40 flex items-center justify-center text-2xl">{emoji}</div>
            <div>
                <p className="font-bold text-sm text-[#1a2e14]">{title}</p>
                <p className="text-xs text-[#556b4a] mt-0.5 leading-relaxed max-w-[220px] mx-auto">{sub}</p>
            </div>
            {href && cta && (
                <Link href={href}
                    className="text-xs font-bold text-white bg-[#347928] px-4 py-2 rounded-xl
                        hover:bg-[#235119] transition-colors no-underline shadow-[0_4px_12px_rgba(52,121,40,0.22)]">
                    {cta}
                </Link>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Profile dropdown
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
                    {/* Header */}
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
                    {/* Menu items */}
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
// Pending payment alert banner
// ─────────────────────────────────────────────────────────────────────────────

function PaymentAlert({ count, onDismiss }: { count: number; onDismiss: () => void }) {
    if (!count) return null;
    return (
        <div className="flex items-center gap-3 bg-amber-50 border-[1.5px] border-amber-200 rounded-2xl px-4 py-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-800 flex-1 font-medium">
                You have <strong>{count} unpaid appointment{count > 1 ? 's' : ''}</strong>.
                Complete payment to confirm your session.
            </p>
            <Link href={route('patient.appointments')}
                className="text-xs font-bold text-amber-700 bg-amber-100 border border-amber-200
                    px-3 py-1.5 rounded-xl hover:bg-amber-200 transition-colors no-underline flex-shrink-0">
                Pay Now
            </Link>
            <button onClick={onDismiss} className="text-amber-400 hover:text-amber-600 transition-colors flex-shrink-0">
                <X className="w-3.5 h-3.5" />
            </button>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Health tips  (static decorative, bottom of dashboard)
// ─────────────────────────────────────────────────────────────────────────────

const TIPS = [
    { icon: <Heart className="w-4 h-4" />, title: 'Stay Hydrated', body: 'Drink at least 8 glasses of water daily to support kidney function and overall metabolism.', bg: 'bg-red-50 border-red-100', iconBg: 'bg-red-100/80' },
    { icon: <Wind className="w-4 h-4" />, title: 'Deep Breathing', body: '5 minutes of deep breathing daily reduces stress hormones and improves lung capacity.', bg: 'bg-sky-50 border-sky-100', iconBg: 'bg-sky-100/80' },
    { icon: <Pill className="w-4 h-4" />, title: 'Take Meds on Time', body: 'Take medications at the same time every day to maintain consistent therapeutic levels.', bg: 'bg-purple-50 border-purple-100', iconBg: 'bg-purple-100/80' },
];

// ─────────────────────────────────────────────────────────────────────────────
// MAIN DASHBOARD CONTENT
// ─────────────────────────────────────────────────────────────────────────────

function DashboardContent({
    user, stats, upcomingAppointments, recentAppointments,
    availableDoctors, recentSymptomChecks, recentHealthInfo,
}: Omit<PageProps, 'auth' | 'notifications'> & { user: AuthUser }) {
    const [alertDismissed, setAlertDismissed] = useState(false);
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const nextAppt = upcomingAppointments?.[0];

    return (
        <div className="flex flex-col gap-6 pb-6" style={{ animation: 'ealaga-up 0.4s ease both' }}>

            {/* ── Payment alert ── */}
            {!alertDismissed && stats.pendingPayments > 0 && (
                <PaymentAlert count={stats.pendingPayments} onDismiss={() => setAlertDismissed(true)} />
            )}

            {/* ── Welcome banner ── */}
            <div className="relative rounded-3xl overflow-hidden bg-[#347928] px-6 py-7
                shadow-[0_12px_40px_rgba(52,121,40,0.24)]">
                {/* Decorative glows */}
                <div className="absolute inset-0 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle at 85% 20%, rgba(192,235,166,0.20) 0%, transparent 55%), radial-gradient(circle at 10% 85%, rgba(252,205,42,0.10) 0%, transparent 45%)' }} />
                {/* Dot grid */}
                <div className="absolute bottom-0 right-6 w-36 h-36 opacity-[0.15] pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1.5px, transparent 1.5px)', backgroundSize: '14px 14px' }} />
                <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 bg-[#FCCD2A] text-[#1a2e14]
                        text-[0.65rem] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
                        <span className="w-1.5 h-1.5 bg-[#1a2e14] rounded-full" />
                        {new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </div>
                    <h2 className="font-['Playfair_Display'] font-black text-white leading-tight mb-2"
                        style={{ fontSize: 'clamp(1.35rem,2.5vw,1.9rem)' }}>
                        {greeting}, {user.first_name}! 👋
                    </h2>
                    <p className="text-white/65 text-sm leading-relaxed max-w-lg">
                        {stats.upcomingCount > 0
                            ? `You have ${stats.upcomingCount} upcoming appointment${stats.upcomingCount > 1 ? 's' : ''}. Keep up with your health!`
                            : 'No upcoming appointments. Book a consultation with a licensed doctor today.'}
                    </p>
                    {/* Next appointment pill */}
                    {nextAppt && (
                        <Link href={route('patient.appointments')}
                            className="mt-3 inline-flex items-center gap-2 bg-white/12 border border-white/20
                                rounded-xl px-3.5 py-2 text-xs text-white backdrop-blur-sm no-underline
                                hover:bg-white/20 transition-colors">
                            <CalendarDays className="w-3.5 h-3.5 flex-shrink-0" />
                            Next: Dr. {nextAppt.doctor.last_name} · {timeFromNow(nextAppt.schedule_datetime)} at {formatTime(nextAppt.schedule_datetime)}
                            <ChevronRight className="w-3 h-3 opacity-60 flex-shrink-0" />
                        </Link>
                    )}
                </div>
            </div>

            {/* ── Stats row ── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard icon={<MessageSquare className="w-5 h-5" />}  label="Total Consultations"  value={stats.totalConsultations} sub="All time" />
                <StatCard icon={<CalendarDays className="w-5 h-5" />}   label="Upcoming"             value={stats.upcomingCount}       sub="Appointments" accent />
                <StatCard icon={<CheckCircle2 className="w-5 h-5" />}   label="Completed"            value={stats.completedCount}      sub="Sessions" />
                <StatCard icon={<TrendingUp className="w-5 h-5" />}     label="Symptom Checks"       value={stats.symptomChecks}       sub="Total logs" />
            </div>

            {/* ── Quick actions ── */}
            <div>
                <SectionLabel>Quick Actions</SectionLabel>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                    <QuickAction
                        icon={<Stethoscope className="w-5 h-5" />}
                        label="Consult a Doctor"
                        sub="Chat or video with a licensed doctor"
                        color="green"
                        href={route('patient.consultation')}
                    />
                    <QuickAction
                        icon={<Activity className="w-5 h-5" />}
                        label="Check Symptoms"
                        sub="Get a preliminary health assessment"
                        color="yellow"
                        href={route('patient.symptom-checker')}
                    />
                    <QuickAction
                        icon={<CalendarDays className="w-5 h-5" />}
                        label="My Appointments"
                        sub="View and manage your schedule"
                        color="light"
                        href={route('patient.appointments')}
                    />
                </div>
            </div>

            {/* ── Two-column: upcoming appointments + online doctors ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Upcoming appointments */}
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <SectionLabel>Upcoming Appointments</SectionLabel>
                        <Link href={route('patient.appointments')}
                            className="flex items-center gap-1 text-xs text-[#347928] font-semibold
                                hover:text-[#235119] transition-colors no-underline">
                            View all <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    {upcomingAppointments.length > 0 ? (
                        <div className="flex flex-col gap-3">
                            {upcomingAppointments.slice(0, 3).map(a => <AppointmentCard key={a.id} appt={a} />)}
                        </div>
                    ) : (
                        <EmptyState
                            emoji="📅" title="No upcoming appointments"
                            sub="Book a consultation with a licensed doctor today."
                            href={route('patient.consultation')} cta="+ Book Now"
                        />
                    )}
                </div>

                {/* Available doctors */}
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <SectionLabel>Available Doctors</SectionLabel>
                        <Link href={route('patient.consultation')}
                            className="flex items-center gap-1 text-xs text-[#347928] font-semibold
                                hover:text-[#235119] transition-colors no-underline">
                            See all <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    {availableDoctors.filter(d => d.is_online).length > 0 ? (
                        <div className="flex flex-col gap-3">
                            {availableDoctors.filter(d => d.is_online).slice(0, 2).map(d => (
                                <DoctorCard key={d.id} doctor={d} />
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            emoji="👨‍⚕️" title="No doctors online right now"
                            sub="Try scheduling an appointment instead."
                            href={route('patient.appointments')} cta="Schedule Appointment"
                        />
                    )}
                </div>
            </div>

            {/* ── Recent symptom checks ── */}
            {recentSymptomChecks.length > 0 && (
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <SectionLabel>Recent Symptom Checks</SectionLabel>
                        <Link href={route('patient.symptom-checker')}
                            className="flex items-center gap-1 text-xs text-[#347928] font-semibold
                                hover:text-[#235119] transition-colors no-underline">
                            View all <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {recentSymptomChecks.slice(0, 2).map(c => <SymptomCard key={c.id} check={c} />)}
                    </div>
                </div>
            )}

            {/* ── Health information ── */}
            {recentHealthInfo.length > 0 && (
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <SectionLabel>Health Information</SectionLabel>
                        <Link href={route('patient.health-information')}
                            className="flex items-center gap-1 text-xs text-[#347928] font-semibold
                                hover:text-[#235119] transition-colors no-underline">
                            Browse all <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                        {recentHealthInfo.slice(0, 3).map(h => <HealthCard key={h.id} info={h} />)}
                    </div>
                </div>
            )}

            {/* ── Consultation history ── */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <SectionLabel>Consultation History</SectionLabel>
                    <Link href={route('patient.appointments')}
                        className="flex items-center gap-1 text-xs text-[#347928] font-semibold
                            hover:text-[#235119] transition-colors no-underline">
                        View all <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>
                {recentAppointments.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        {recentAppointments.slice(0, 4).map(a => <AppointmentCard key={a.id} appt={a} />)}
                    </div>
                ) : (
                    <EmptyState
                        emoji="📋" title="No consultation history yet"
                        sub="Your completed sessions will appear here."
                    />
                )}
            </div>

            {/* ── Health tips strip ── */}
            <div>
                <SectionLabel>Daily Health Tips</SectionLabel>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                    {TIPS.map(tip => (
                        <div key={tip.title}
                            className={`rounded-2xl p-4 border-[1.5px] ${tip.bg}
                                hover:-translate-y-0.5 transition-transform duration-250`}>
                            <div className={`w-8 h-8 rounded-xl ${tip.iconBg} flex items-center justify-center text-[#347928] mb-3`}>
                                {tip.icon}
                            </div>
                            <p className="font-bold text-sm text-[#1a2e14] mb-1">{tip.title}</p>
                            <p className="text-xs text-[#556b4a] leading-relaxed">{tip.body}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Health profile card ── */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/10 p-5
                shadow-[0_2px_10px_rgba(52,121,40,0.05)]">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#C0EBA6]/50 flex items-center justify-center text-xl">🩺</div>
                    <div>
                        <SectionLabel>Your Health Profile</SectionLabel>
                        <p className="text-[#556b4a] text-xs">Personal information on file</p>
                    </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { label: 'Full Name', value: `${user.first_name} ${user.middle_name ?? ''} ${user.last_name}`.trim() },
                        { label: 'Email', value: user.email },
                        { label: 'Phone', value: user.phone ?? 'Not provided' },
                        { label: 'Account Type', value: user.type.charAt(0).toUpperCase() + user.type.slice(1) },
                    ].map(row => (
                        <div key={row.label}>
                            <p className="text-[0.65rem] font-bold uppercase tracking-wide text-[#556b4a]">{row.label}</p>
                            <p className="text-sm font-semibold text-[#1a2e14] mt-0.5 truncate">{row.value}</p>
                        </div>
                    ))}
                    {user.bio && (
                        <>
                            {user.bio.age && (
                                <div>
                                    <p className="text-[0.65rem] font-bold uppercase tracking-wide text-[#556b4a]">Age</p>
                                    <p className="text-sm font-semibold text-[#1a2e14] mt-0.5">{user.bio.age} years old</p>
                                </div>
                            )}
                            {user.bio.gender && (
                                <div>
                                    <p className="text-[0.65rem] font-bold uppercase tracking-wide text-[#556b4a]">Gender</p>
                                    <p className="text-sm font-semibold text-[#1a2e14] mt-0.5 capitalize">{user.bio.gender}</p>
                                </div>
                            )}
                            {user.bio.medical_history?.length > 0 && (
                                <div className="col-span-2 sm:col-span-4">
                                    <p className="text-[0.65rem] font-bold uppercase tracking-wide text-[#556b4a] mb-1.5">Medical History</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {user.bio.medical_history.map(h => (
                                            <span key={h} className="text-xs bg-[#C0EBA6]/40 text-[#235119] px-2.5 py-1 rounded-full font-medium capitalize">{h}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT EXPORT – replaces the existing dashboard.tsx in resources/js/pages/
// ─────────────────────────────────────────────────────────────────────────────

export default function Dashboard() {
    const {
        auth,
        upcomingAppointments = [],
        recentAppointments   = [],
        recentSymptomChecks  = [],
        availableDoctors     = [],
        recentHealthInfo     = [],
        stats = { totalConsultations: 0, upcomingCount: 0, completedCount: 0, symptomChecks: 0, pendingPayments: 0 },
        notifications        = 0,
    } = usePage<PageProps>().props;

    const user = auth.user;

    // ── Initial page load animation ──────────────────────────────────────────
    const [booting, setBooting] = useState(true);
    useEffect(() => {
        const t = setTimeout(() => setBooting(false), 1600);
        return () => clearTimeout(t);
    }, []);

    // ── Active nav tab (visual only – actual navigation via Inertia Link) ──
    // We track the current page by URL to highlight the correct nav item.
    const currentPath = window.location.pathname;
    const activeTab = ((): TabId => {
        if (currentPath.includes('consultation'))   return 'consultations';
        if (currentPath.includes('appointment'))    return 'appointments';
        if (currentPath.includes('symptom'))        return 'symptom-checker';
        if (currentPath.includes('health'))         return 'health-info';
        return 'dashboard';
    })();

    if (booting) return <LoadingScreen />;

    // ─────────────────────────────────────────────────────────────────────────
    // Shared CSS keyframe injection (once per mount)
    // ─────────────────────────────────────────────────────────────────────────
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
        @keyframes ealaga-fade {
            from { opacity:0; } to { opacity:1; }
        }

        /* Scrollbar */
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #FFFBE6; }
        ::-webkit-scrollbar-thumb { background: #C0EBA6; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #347928; }

        /* Nav active underline helper (desktop) */
        .nav-active-bar {
            position: absolute;
            bottom: -18px; left: 50%; transform: translateX(-50%);
            width: 20px; height: 2px;
            background: #FCCD2A; border-radius: 999px;
        }
        /* Mobile bottom-nav safe area */
        .bottom-nav { padding-bottom: env(safe-area-inset-bottom, 0px); }
    `;

    const sharedProps = {
        user, stats, upcomingAppointments, recentAppointments,
        availableDoctors, recentSymptomChecks, recentHealthInfo,
    };

    return (
        <>
            <Head title="Dashboard – eAlaga" />
            <style>{CSS}</style>

            {/* ══════════════════════════════════════════════════════════════
                DESKTOP  (md and above)
            ══════════════════════════════════════════════════════════════ */}
            <div className="hidden md:flex flex-col min-h-screen bg-[#FFFBE6]">

                {/* ── Desktop top nav ── */}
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

                {/* ── Desktop main content ── */}
                <main className="mt-[65px] flex-1 px-6 lg:px-10 xl:px-16 py-7 max-w-[1400px] mx-auto w-full">
                    <DashboardContent {...sharedProps} />
                </main>

                {/* ── Desktop footer ── */}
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

                {/* ── Mobile top bar ── */}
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

                {/* ── Mobile page sub-header ── */}
                <div className="fixed top-[57px] left-0 right-0 z-30
                    bg-[#FFFBE6]/95 backdrop-blur-sm border-b border-[#347928]/06
                    px-4 pt-2.5 pb-2">
                    {activeTab === 'dashboard' ? (
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[0.6rem] text-[#556b4a] font-medium uppercase tracking-wider">
                                    {new Date().toLocaleDateString('en-PH', { weekday: 'long' })}
                                </p>
                                <h1 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-lg leading-tight">
                                    {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}, {user.first_name} 👋
                                </h1>
                            </div>
                            {stats.upcomingCount > 0 && (
                                <div className="flex items-center gap-1 bg-[#FCCD2A]/30 text-[#7a5c00]
                                    text-[0.65rem] font-bold px-2.5 py-1 rounded-full border border-[#FCCD2A]/50">
                                    <CalendarDays className="w-3 h-3" />
                                    {stats.upcomingCount} upcoming
                                </div>
                            )}
                        </div>
                    ) : (
                        <h1 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-lg">
                            {NAV.find(n => n.id === activeTab)?.label}
                        </h1>
                    )}
                </div>

                {/* ── Mobile scrollable main ── */}
                <main className="flex-1 px-4 pt-[108px] pb-[76px] overflow-y-auto">
                    <DashboardContent {...sharedProps} />
                </main>

                {/* ── Mobile bottom nav bar ── */}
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
                                {/* Top active indicator */}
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