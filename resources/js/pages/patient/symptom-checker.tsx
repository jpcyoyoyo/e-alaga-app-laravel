/**
 * eAlaga – Patient Symptom Checker
 * File: resources/js/pages/patient/symptom-checker.tsx
 *
 * Routing (Inertia routes used):
 *   route('patient.dashboard')
 *   route('patient.consultation')
 *   route('patient.appointments')
 *   route('patient.symptom-checker')   ← current page
 *   route('patient.health-information')
 *   route('logout')  → POST via router.post()
 *
 * DB alignment:
 *   symptom_checker table: user_id, symptoms (JSON), suggested_conditions (JSON),
 *   advice (TEXT), severity enum('low','medium','high'), created_at
 *
 * Laravel controller injects via Inertia::render():
 *   auth.user       → AuthUser
 *   pastChecks      → SymptomCheck[]
 *   notifications   → number
 */

import { useState, useEffect, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, MessageSquare, CalendarDays, Activity,
    BookOpen, LogOut, Bell, ChevronRight, ChevronDown,
    Stethoscope, User, X, Search, AlertTriangle,
    CheckCircle2, Info, ArrowRight, RotateCcw, Clock,
    Heart, Thermometer, Wind, Zap, Droplets, Eye,
    Bone, Brain, Stomach, Plus, Minus, ChevronLeft,
    Shield, ArrowUpRight, History, Filter,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface PatientBio {
    age: number;
    gender: string;
    medical_history: string[];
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

interface SymptomCheck {
    id: number;
    symptoms: string[];
    suggested_conditions: Array<{ name: string; likelihood: number }>;
    advice: string;
    severity: 'low' | 'medium' | 'high';
    created_at: string;
}

interface PageProps {
    auth: { user: AuthUser };
    pastChecks: SymptomCheck[];
    notifications: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Symptom data  (aligned with DB spec: checkbox + typing)
// ─────────────────────────────────────────────────────────────────────────────

interface SymptomDef {
    id: string;
    name: string;
    category: string;
    icon: React.ReactNode;
}

const SYMPTOM_CATEGORIES: { id: string; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'all',          label: 'All',          icon: <Activity className="w-3.5 h-3.5" />, color: 'bg-[#347928] text-white' },
    { id: 'respiratory',  label: 'Respiratory',  icon: <Wind className="w-3.5 h-3.5" />,        color: 'bg-sky-100 text-sky-700' },
    { id: 'fever',        label: 'Fever/Pain',   icon: <Thermometer className="w-3.5 h-3.5" />, color: 'bg-red-100 text-red-700' },
    { id: 'digestive',    label: 'Digestive',    icon: <Droplets className="w-3.5 h-3.5" />,    color: 'bg-amber-100 text-amber-700' },
    { id: 'neurological', label: 'Neurological', icon: <Brain className="w-3.5 h-3.5" />,       color: 'bg-purple-100 text-purple-700' },
    { id: 'skin',         label: 'Skin/Eyes',    icon: <Eye className="w-3.5 h-3.5" />,         color: 'bg-emerald-100 text-emerald-700' },
    { id: 'musculo',      label: 'Muscle/Bone',  icon: <Bone className="w-3.5 h-3.5" />,        color: 'bg-orange-100 text-orange-700' },
    { id: 'general',      label: 'General',      icon: <Heart className="w-3.5 h-3.5" />,       color: 'bg-pink-100 text-pink-700' },
];

const ALL_SYMPTOMS: SymptomDef[] = [
    // Respiratory
    { id: 'cough',               name: 'Cough',               category: 'respiratory',  icon: <Wind className="w-3.5 h-3.5" /> },
    { id: 'shortness_of_breath', name: 'Shortness of Breath', category: 'respiratory',  icon: <Wind className="w-3.5 h-3.5" /> },
    { id: 'sore_throat',         name: 'Sore Throat',         category: 'respiratory',  icon: <Wind className="w-3.5 h-3.5" /> },
    { id: 'runny_nose',          name: 'Runny Nose',          category: 'respiratory',  icon: <Droplets className="w-3.5 h-3.5" /> },
    { id: 'nasal_congestion',    name: 'Nasal Congestion',    category: 'respiratory',  icon: <Droplets className="w-3.5 h-3.5" /> },
    { id: 'wheezing',            name: 'Wheezing',            category: 'respiratory',  icon: <Wind className="w-3.5 h-3.5" /> },
    // Fever/Pain
    { id: 'fever',               name: 'Fever',               category: 'fever',        icon: <Thermometer className="w-3.5 h-3.5" /> },
    { id: 'chills',              name: 'Chills',              category: 'fever',        icon: <Thermometer className="w-3.5 h-3.5" /> },
    { id: 'headache',            name: 'Headache',            category: 'fever',        icon: <Brain className="w-3.5 h-3.5" /> },
    { id: 'body_ache',           name: 'Body Ache',           category: 'fever',        icon: <Bone className="w-3.5 h-3.5" /> },
    { id: 'chest_pain',          name: 'Chest Pain',          category: 'fever',        icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'joint_pain',          name: 'Joint Pain',          category: 'fever',        icon: <Bone className="w-3.5 h-3.5" /> },
    // Digestive
    { id: 'nausea',              name: 'Nausea',              category: 'digestive',    icon: <Droplets className="w-3.5 h-3.5" /> },
    { id: 'vomiting',            name: 'Vomiting',            category: 'digestive',    icon: <Droplets className="w-3.5 h-3.5" /> },
    { id: 'diarrhea',            name: 'Diarrhea',            category: 'digestive',    icon: <Droplets className="w-3.5 h-3.5" /> },
    { id: 'abdominal_pain',      name: 'Abdominal Pain',      category: 'digestive',    icon: <Droplets className="w-3.5 h-3.5" /> },
    { id: 'loss_of_appetite',    name: 'Loss of Appetite',    category: 'digestive',    icon: <Minus className="w-3.5 h-3.5" /> },
    { id: 'bloating',            name: 'Bloating',            category: 'digestive',    icon: <Droplets className="w-3.5 h-3.5" /> },
    // Neurological
    { id: 'dizziness',           name: 'Dizziness',           category: 'neurological', icon: <Brain className="w-3.5 h-3.5" /> },
    { id: 'confusion',           name: 'Confusion',           category: 'neurological', icon: <Brain className="w-3.5 h-3.5" /> },
    { id: 'numbness',            name: 'Numbness/Tingling',   category: 'neurological', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'vision_changes',      name: 'Vision Changes',      category: 'neurological', icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'memory_issues',       name: 'Memory Issues',       category: 'neurological', icon: <Brain className="w-3.5 h-3.5" /> },
    // Skin/Eyes
    { id: 'rash',                name: 'Skin Rash',           category: 'skin',         icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'itching',             name: 'Itching',             category: 'skin',         icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'yellow_eyes',         name: 'Yellow Eyes/Skin',    category: 'skin',         icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'eye_discharge',       name: 'Eye Discharge',       category: 'skin',         icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'swelling',            name: 'Swelling',            category: 'skin',         icon: <Plus className="w-3.5 h-3.5" /> },
    // Musculoskeletal
    { id: 'muscle_weakness',     name: 'Muscle Weakness',     category: 'musculo',      icon: <Bone className="w-3.5 h-3.5" /> },
    { id: 'back_pain',           name: 'Back Pain',           category: 'musculo',      icon: <Bone className="w-3.5 h-3.5" /> },
    { id: 'neck_stiffness',      name: 'Neck Stiffness',      category: 'musculo',      icon: <Bone className="w-3.5 h-3.5" /> },
    { id: 'cramps',              name: 'Muscle Cramps',       category: 'musculo',      icon: <Zap className="w-3.5 h-3.5" /> },
    // General
    { id: 'fatigue',             name: 'Fatigue',             category: 'general',      icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'loss_of_smell',       name: 'Loss of Smell/Taste', category: 'general',      icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'night_sweats',        name: 'Night Sweats',        category: 'general',      icon: <Droplets className="w-3.5 h-3.5" /> },
    { id: 'weight_loss',         name: 'Unexplained Weight Loss', category: 'general',  icon: <Minus className="w-3.5 h-3.5" /> },
    { id: 'palpitations',        name: 'Heart Palpitations',  category: 'general',      icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'insomnia',            name: 'Insomnia',            category: 'general',      icon: <Clock className="w-3.5 h-3.5" /> },
];

type Severity = 'mild' | 'moderate' | 'severe';

interface SelectedSymptom {
    id: string;
    name: string;
    severity: Severity;
    category: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Diagnosis engine  (frontend logic; backend should replicate for DB persist)
// ─────────────────────────────────────────────────────────────────────────────

interface DiagnosisResult {
    severity: 'low' | 'medium' | 'high';
    conditions: Array<{ name: string; likelihood: number; description: string }>;
    advice: string;
    urgency: string;
    selfCare: string[];
    redFlags: string[];
    recommended_action: string;
}

function computeDiagnosis(symptoms: SelectedSymptom[]): DiagnosisResult {
    const ids = symptoms.map(s => s.id);
    const severeCount = symptoms.filter(s => s.severity === 'severe').length;
    const total = symptoms.length;

    // Red flag symptom IDs
    const redFlagIds = ['chest_pain', 'shortness_of_breath', 'confusion', 'yellow_eyes', 'vision_changes', 'neck_stiffness'];
    const hasRedFlag = ids.some(id => redFlagIds.includes(id));

    // Determine overall severity
    let overallSeverity: 'low' | 'medium' | 'high' = 'low';
    if (hasRedFlag || severeCount >= 2) overallSeverity = 'high';
    else if (severeCount >= 1 || total >= 5) overallSeverity = 'medium';

    // Condition matching
    const conditions: Array<{ name: string; likelihood: number; description: string }> = [];

    if (ids.includes('fever') && ids.includes('cough') && ids.includes('body_ache')) {
        conditions.push({ name: 'Influenza (Flu)', likelihood: 0.88, description: 'A viral respiratory infection causing fever, body aches, and cough.' });
    }
    if (ids.includes('cough') && ids.includes('runny_nose') && ids.includes('sore_throat')) {
        conditions.push({ name: 'Common Cold', likelihood: 0.82, description: 'A mild viral upper respiratory infection affecting the nose and throat.' });
    }
    if (ids.includes('fever') && ids.includes('rash')) {
        conditions.push({ name: 'Dengue Fever', likelihood: 0.74, description: 'A mosquito-borne illness common in tropical regions like the Philippines.' });
    }
    if (ids.includes('nausea') && ids.includes('vomiting') && ids.includes('diarrhea')) {
        conditions.push({ name: 'Gastroenteritis', likelihood: 0.80, description: 'Inflammation of the stomach and intestines, often from infection.' });
    }
    if (ids.includes('headache') && ids.includes('fever') && ids.includes('neck_stiffness')) {
        conditions.push({ name: 'Meningitis (possible)', likelihood: 0.65, description: 'Inflammation of the membranes surrounding the brain and spinal cord. Seek emergency care.' });
    }
    if (ids.includes('shortness_of_breath') && ids.includes('chest_pain')) {
        conditions.push({ name: 'Cardiac/Respiratory Emergency', likelihood: 0.70, description: 'Symptoms may indicate a serious heart or lung condition. Seek emergency care immediately.' });
    }
    if (ids.includes('fatigue') && ids.includes('loss_of_appetite') && ids.includes('abdominal_pain')) {
        conditions.push({ name: 'Hepatitis (possible)', likelihood: 0.55, description: 'Inflammation of the liver. Yellow eyes or skin may be present.' });
    }
    if (ids.includes('fatigue') && ids.includes('headache') && total <= 3) {
        conditions.push({ name: 'Tension Headache / Stress', likelihood: 0.72, description: 'Common condition often linked to stress, dehydration, or lack of sleep.' });
    }
    if (ids.includes('cough') && ids.includes('night_sweats') && ids.includes('weight_loss')) {
        conditions.push({ name: 'Tuberculosis (possible)', likelihood: 0.60, description: 'A bacterial infection primarily affecting the lungs, common in the Philippines.' });
    }
    if (conditions.length === 0) {
        conditions.push({
            name: total >= 4 ? 'Viral Infection (unspecified)' : 'Mild Illness / Fatigue',
            likelihood: 0.65,
            description: 'Your symptoms may indicate a viral or general illness. Monitor closely.',
        });
    }

    // Sort by likelihood
    conditions.sort((a, b) => b.likelihood - a.likelihood);

    // Build advice
    const adviceMap: Record<'low' | 'medium' | 'high', string> = {
        low: 'Your symptoms appear mild. Rest, stay hydrated, and monitor for any changes. Consult a doctor if symptoms persist beyond 3 days or worsen.',
        medium: 'Your symptoms suggest a moderate condition. We recommend booking an online consultation with a doctor for proper evaluation and guidance.',
        high: 'Your symptoms indicate a potentially serious condition. Please seek medical attention immediately or visit the nearest emergency room.',
    };

    const selfCareMap: Record<'low' | 'medium' | 'high', string[]> = {
        low: ['Drink 8–10 glasses of water daily', 'Get adequate rest (7–9 hours)', 'Take over-the-counter medication if needed (paracetamol for fever/pain)', 'Monitor temperature every 4 hours', 'Eat light, easily digestible foods'],
        medium: ['Rest immediately and avoid strenuous activities', 'Stay hydrated', 'Take prescribed or OTC medication as appropriate', 'Book an online consultation for proper diagnosis', 'Isolate if you suspect a contagious illness'],
        high: ['Seek emergency medical care immediately', 'Do not drive yourself — ask someone to assist you', 'Call your doctor or emergency services', 'Keep a record of all symptoms and onset time', 'Do not take any medication without medical guidance'],
    };

    const redFlagsPresent = symptoms
        .filter(s => redFlagIds.includes(s.id))
        .map(s => s.name);

    const urgencyMap: Record<'low' | 'medium' | 'high', string> = {
        low:    'Monitor at home',
        medium: 'Consult a doctor within 24–48 hours',
        high:   'Seek immediate emergency care',
    };

    return {
        severity: overallSeverity,
        conditions: conditions.slice(0, 3),
        advice: adviceMap[overallSeverity],
        urgency: urgencyMap[overallSeverity],
        selfCare: selfCareMap[overallSeverity],
        redFlags: redFlagsPresent,
        recommended_action: overallSeverity === 'high' ? 'emergency' : overallSeverity === 'medium' ? 'consult' : 'monitor',
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function formatDate(dt: string) {
    return new Date(dt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}
function formatTime(dt: string) {
    return new Date(dt).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function severityRing(s: 'low' | 'medium' | 'high') {
    return {
        low:    'border-emerald-400 bg-emerald-50 text-emerald-700',
        medium: 'border-amber-400   bg-amber-50   text-amber-700',
        high:   'border-red-400     bg-red-50     text-red-700',
    }[s];
}
function severityDot(s: 'low' | 'medium' | 'high') {
    return { low: 'bg-emerald-500', medium: 'bg-amber-500', high: 'bg-red-500' }[s];
}
function severityLabel(s: 'low' | 'medium' | 'high') {
    return { low: 'Low Risk', medium: 'Moderate Risk', high: 'High Risk' }[s];
}

// ─────────────────────────────────────────────────────────────────────────────
// Nav config  (mirrors dashboard.tsx exactly)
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
// Loading Screen  (full-page, shown on initial mount)
// ─────────────────────────────────────────────────────────────────────────────

function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#FFFBE6]"
            aria-label="Loading eAlaga Symptom Checker">
            <div style={{ animation: 'ealaga-ring 2s ease-in-out infinite', background: 'rgba(192,235,166,0.35)' }}
                className="w-32 h-32 rounded-full flex items-center justify-center">
                <div className="w-[84px] h-[84px] rounded-[22px] bg-[#347928] flex items-center justify-center relative overflow-hidden shadow-[0_12px_40px_rgba(52,121,40,0.35)]">
                    <div style={{ animation: 'ealaga-sweep 2.4s linear infinite', background: 'conic-gradient(from 0deg, transparent 0%, rgba(255,251,230,0.8) 50%, transparent 100%)' }}
                        className="absolute inset-0 opacity-20" />
                    <Activity className="w-10 h-10 text-white relative z-10" />
                </div>
            </div>
            <div className="mt-5 text-center" style={{ animation: 'ealaga-up 0.6s ease both' }}>
                <p className="font-['Playfair_Display'] font-black text-[#347928] text-[1.6rem] leading-tight tracking-tight">eAlaga</p>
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
                <p className="text-[#556b4a] text-sm font-medium">Loading Symptom Checker…</p>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Analysis Loading Screen  (shown between steps 2 → 3 → 4)
// ─────────────────────────────────────────────────────────────────────────────

function AnalysisLoader({ onDone }: { onDone: () => void }) {
    const steps = [
        'Analyzing your symptoms…',
        'Matching symptom patterns…',
        'Evaluating risk level…',
        'Preparing your results…',
    ];
    const [step, setStep] = useState(0);

    useEffect(() => {
        const intervals = steps.map((_, i) =>
            setTimeout(() => setStep(i), i * 520)
        );
        const done = setTimeout(onDone, steps.length * 520 + 300);
        return () => { intervals.forEach(clearTimeout); clearTimeout(done); };
    }, []);

    return (
        <div className="flex flex-col items-center justify-center py-20 gap-6" style={{ animation: 'ealaga-up 0.4s ease both' }}>
            {/* Animated logo */}
            <div className="relative">
                <div style={{ animation: 'ealaga-ring 1.8s ease-in-out infinite', background: 'rgba(192,235,166,0.30)' }}
                    className="w-24 h-24 rounded-full flex items-center justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-[#347928] flex items-center justify-center shadow-[0_8px_28px_rgba(52,121,40,0.30)] relative overflow-hidden">
                        <div style={{ animation: 'ealaga-sweep 2s linear infinite', background: 'conic-gradient(from 0deg, transparent 0%, rgba(255,251,230,0.6) 50%, transparent 100%)' }}
                            className="absolute inset-0 opacity-25" />
                        <Activity className="w-7 h-7 text-white relative z-10" />
                    </div>
                </div>
            </div>

            <div className="text-center">
                <p className="font-['Playfair_Display'] font-black text-[#347928] text-xl mb-1">eAlaga</p>
                <p className="text-[0.58rem] text-[#556b4a] font-medium uppercase tracking-[0.14em]">Affordable Healthcare Anytime, Anywhere</p>
            </div>

            <div className="flex flex-col items-center gap-3">
                <div className="flex gap-1.5">
                    {[0, 1, 2].map(i => (
                        <span key={i} className="w-2 h-2 rounded-full bg-[#347928]"
                            style={{ animation: 'ealaga-dot 1.4s ease-in-out infinite', animationDelay: `${i * 0.18}s` }} />
                    ))}
                </div>
                <div className="h-5 overflow-hidden">
                    <p className="text-[#556b4a] text-sm font-medium text-center" style={{ animation: 'ealaga-up 0.3s ease both' }}>
                        {steps[step]}
                    </p>
                </div>
            </div>

            <div className="w-64 bg-[#C0EBA6]/40 rounded-full h-1.5 overflow-hidden">
                <div className="h-full bg-[#347928] rounded-full transition-all duration-500"
                    style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section label
// ─────────────────────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div className="inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.12em] mb-1 text-[#347928]">
            <span className="w-4 h-0.5 rounded-full bg-[#FCCD2A]" />
            {children}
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
// Symptom toggle chip
// ─────────────────────────────────────────────────────────────────────────────

function SymptomChip({
    symptom, selected, onToggle,
}: {
    symptom: SymptomDef; selected: boolean; onToggle: () => void;
}) {
    return (
        <button
            onClick={onToggle}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border-[1.5px] text-left
                transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] text-sm font-medium
                ${selected
                    ? 'border-[#347928] bg-[#347928] text-white shadow-[0_4px_14px_rgba(52,121,40,0.25)]'
                    : 'border-[#347928]/12 bg-white text-[#1a2e14] hover:border-[#C0EBA6] hover:shadow-[0_4px_12px_rgba(52,121,40,0.09)] shadow-[0_1px_4px_rgba(52,121,40,0.05)]'
                }`}>
            <span className={selected ? 'text-white/80' : 'text-[#347928]'}>{symptom.icon}</span>
            <span className="leading-tight">{symptom.name}</span>
            {selected && <CheckCircle2 className="w-3.5 h-3.5 ml-auto flex-shrink-0 text-white/80" />}
        </button>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Past check card
// ─────────────────────────────────────────────────────────────────────────────

function PastCheckCard({ check }: { check: SymptomCheck }) {
    const top = check.suggested_conditions[0];
    return (
        <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-4
            hover:border-[#C0EBA6] hover:shadow-[0_6px_24px_rgba(52,121,40,0.09)]
            transition-all duration-250 shadow-[0_2px_8px_rgba(52,121,40,0.04)]">
            <div className="flex items-start justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 text-[0.62rem] text-[#556b4a]">
                    <Clock className="w-3 h-3" />
                    {formatDate(check.created_at)} · {formatTime(check.created_at)}
                </div>
                <span className={`text-[0.62rem] font-bold px-2.5 py-0.5 rounded-full border capitalize ${
                    check.severity === 'high'   ? 'bg-red-50 text-red-700 border-red-200' :
                    check.severity === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                  'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                    {severityLabel(check.severity)}
                </span>
            </div>

            <div className="flex flex-wrap gap-1 mb-2.5">
                {check.symptoms.slice(0, 4).map(s => (
                    <span key={s} className="text-[0.62rem] bg-[#C0EBA6]/40 text-[#235119] px-2 py-0.5 rounded-full font-medium capitalize">
                        {s.replace(/_/g, ' ')}
                    </span>
                ))}
                {check.symptoms.length > 4 && (
                    <span className="text-[0.62rem] bg-[#347928]/10 text-[#347928] px-2 py-0.5 rounded-full">
                        +{check.symptoms.length - 4} more
                    </span>
                )}
            </div>

            {top && (
                <p className="text-sm font-bold text-[#1a2e14] leading-tight mb-1">
                    {top.name}
                    <span className="ml-1.5 text-xs font-normal text-[#556b4a]">
                        ({Math.round(top.likelihood * 100)}% likely)
                    </span>
                </p>
            )}
            <p className="text-xs text-[#556b4a] leading-relaxed line-clamp-2">{check.advice}</p>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 1 – Disclaimer
// ─────────────────────────────────────────────────────────────────────────────

function Step1Disclaimer({ onStart }: { onStart: () => void }) {
    return (
        <div className="flex flex-col gap-5" style={{ animation: 'ealaga-up 0.4s ease both' }}>
            {/* Hero banner */}
            <div className="relative rounded-3xl overflow-hidden bg-[#347928] px-6 py-8 shadow-[0_12px_40px_rgba(52,121,40,0.24)]">
                <div className="absolute inset-0 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(192,235,166,0.20) 0%, transparent 55%), radial-gradient(circle at 10% 80%, rgba(252,205,42,0.10) 0%, transparent 45%)' }} />
                <div className="absolute bottom-0 right-6 w-40 h-40 opacity-[0.12] pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1.5px, transparent 1.5px)', backgroundSize: '14px 14px' }} />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/20">
                        <Activity className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <div className="inline-flex items-center gap-2 bg-[#FCCD2A] text-[#1a2e14] text-[0.62rem] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2.5">
                            <Shield className="w-3 h-3" /> AI-Assisted Health Screening
                        </div>
                        <h1 className="font-['Playfair_Display'] font-black text-white leading-tight mb-1.5" style={{ fontSize: 'clamp(1.4rem,2.5vw,2rem)' }}>
                            Symptom Checker
                        </h1>
                        <p className="text-white/65 text-sm leading-relaxed max-w-lg">
                            Get a preliminary health assessment based on your symptoms. This tool helps you understand your condition before consulting a licensed doctor.
                        </p>
                    </div>
                </div>
            </div>

            {/* Disclaimer card */}
            <div className="bg-amber-50 border-[1.5px] border-amber-200 rounded-2xl p-5">
                <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                        <h3 className="font-bold text-amber-900 text-sm mb-1.5">Important Disclaimer</h3>
                        <ul className="space-y-1.5 text-xs text-amber-800 leading-relaxed">
                            <li className="flex items-start gap-2"><span className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />This tool is a <strong>preliminary screening aid only</strong> and does not replace professional medical diagnosis.</li>
                            <li className="flex items-start gap-2"><span className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />Results are based on symptom patterns and <strong>may not be accurate</strong> for all conditions.</li>
                            <li className="flex items-start gap-2"><span className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />Always consult a <strong>licensed healthcare professional</strong> for proper diagnosis and treatment.</li>
                            <li className="flex items-start gap-2"><span className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />If you have a <strong>medical emergency</strong>, call emergency services or go to the nearest hospital immediately.</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* How it works */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-5 shadow-[0_2px_10px_rgba(52,121,40,0.05)]">
                <SectionLabel>How It Works</SectionLabel>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
                    {[
                        { step: '01', icon: <CheckCircle2 className="w-5 h-5" />, title: 'Select Symptoms', desc: 'Choose from our list or type your specific symptoms and rate their severity.' },
                        { step: '02', icon: <Activity className="w-5 h-5" />,     title: 'AI Analysis',    desc: 'Our system analyzes your symptom profile against medical condition patterns.' },
                        { step: '03', icon: <Stethoscope className="w-5 h-5" />, title: 'Get Results',    desc: 'Receive possible conditions, risk level, and recommended next steps.' },
                    ].map(item => (
                        <div key={item.step} className="flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[#C0EBA6]/50 flex items-center justify-center text-[#347928] flex-shrink-0">
                                    {item.icon}
                                </div>
                                <span className="text-[0.62rem] font-black text-[#FCCD2A] bg-[#347928] px-2 py-0.5 rounded-lg">{item.step}</span>
                            </div>
                            <div>
                                <p className="font-bold text-sm text-[#1a2e14] mb-0.5">{item.title}</p>
                                <p className="text-xs text-[#556b4a] leading-relaxed">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Start button */}
            <button
                onClick={onStart}
                className="w-full flex items-center justify-center gap-3 bg-[#347928] text-white
                    py-4 rounded-2xl font-bold text-base hover:bg-[#235119] active:scale-[0.98]
                    transition-all duration-200 shadow-[0_8px_28px_rgba(52,121,40,0.28)]
                    hover:shadow-[0_14px_36px_rgba(52,121,40,0.38)]">
                <Activity className="w-5 h-5" />
                Start Symptom Check
                <ArrowRight className="w-5 h-5" />
            </button>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 2 – Symptom Selection
// ─────────────────────────────────────────────────────────────────────────────

function Step2Selection({
    selected, onToggle, onUpdateSeverity, onCustomAdd, onBack, onAnalyze,
}: {
    selected: SelectedSymptom[];
    onToggle: (s: SymptomDef) => void;
    onUpdateSeverity: (id: string, sev: Severity) => void;
    onCustomAdd: (name: string) => void;
    onBack: () => void;
    onAnalyze: () => void;
}) {
    const [activeCategory, setActiveCategory] = useState('all');
    const [search, setSearch] = useState('');
    const [customInput, setCustomInput] = useState('');
    const [showSeverityPanel, setShowSeverityPanel] = useState(false);

    const filtered = ALL_SYMPTOMS.filter(s => {
        const matchCat = activeCategory === 'all' || s.category === activeCategory;
        const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
        return matchCat && matchSearch;
    });

    const handleCustomAdd = () => {
        const trimmed = customInput.trim();
        if (!trimmed) return;
        onCustomAdd(trimmed);
        setCustomInput('');
    };

    return (
        <div className="flex flex-col gap-5" style={{ animation: 'ealaga-up 0.4s ease both' }}>
            {/* Header */}
            <div className="flex items-center gap-3">
                <button onClick={onBack}
                    className="w-9 h-9 rounded-xl border-[1.5px] border-[#347928]/12 bg-white flex items-center justify-center
                        hover:border-[#C0EBA6] hover:bg-[#FFFBE6] transition-colors shadow-[0_2px_8px_rgba(52,121,40,0.06)]">
                    <ChevronLeft className="w-4 h-4 text-[#347928]" />
                </button>
                <div>
                    <SectionLabel>Step 1 of 2</SectionLabel>
                    <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-xl leading-tight">Select Your Symptoms</h2>
                </div>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-[#C0EBA6]/30 rounded-full h-1.5">
                <div className="h-full bg-[#347928] rounded-full transition-all duration-500" style={{ width: '50%' }} />
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#556b4a]" />
                <input
                    type="text"
                    placeholder="Search symptoms…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-[1.5px] border-[#347928]/12 bg-white
                        text-sm text-[#1a2e14] placeholder:text-[#556b4a]/50
                        focus:outline-none focus:border-[#347928] focus:ring-2 focus:ring-[#C0EBA6]/50
                        shadow-[0_2px_8px_rgba(52,121,40,0.05)] transition-all"
                />
                {search && (
                    <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#556b4a] hover:text-[#347928]">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Category filter */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
                {SYMPTOM_CATEGORIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold
                            whitespace-nowrap transition-all duration-200 flex-shrink-0 border-[1.5px]
                            ${activeCategory === cat.id
                                ? 'bg-[#347928] text-white border-[#347928] shadow-[0_4px_12px_rgba(52,121,40,0.22)]'
                                : 'bg-white text-[#556b4a] border-[#347928]/12 hover:border-[#C0EBA6] hover:text-[#347928]'
                            }`}>
                        {cat.icon}
                        {cat.label}
                    </button>
                ))}
            </div>

            {/* Symptom grid */}
            <div>
                {filtered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {filtered.map(s => (
                            <SymptomChip
                                key={s.id}
                                symptom={s}
                                selected={selected.some(sel => sel.id === s.id)}
                                onToggle={() => onToggle(s)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center py-8 text-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#C0EBA6]/40 flex items-center justify-center text-xl">🔍</div>
                        <p className="text-sm font-bold text-[#1a2e14]">No symptoms found</p>
                        <p className="text-xs text-[#556b4a]">Try a different search or add a custom symptom below.</p>
                    </div>
                )}
            </div>

            {/* Custom symptom input */}
            <div className="bg-white rounded-2xl border-[1.5px] border-dashed border-[#347928]/20 p-4">
                <p className="text-xs font-bold text-[#556b4a] uppercase tracking-wide mb-2.5">Add a Custom Symptom</p>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={customInput}
                        onChange={e => setCustomInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleCustomAdd()}
                        placeholder="Type a symptom not listed above…"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#347928]/12 bg-[#FFFBE6]
                            text-sm text-[#1a2e14] placeholder:text-[#556b4a]/40
                            focus:outline-none focus:border-[#347928] focus:ring-2 focus:ring-[#C0EBA6]/40 transition-all"
                    />
                    <button
                        onClick={handleCustomAdd}
                        disabled={!customInput.trim()}
                        className="px-4 py-2.5 rounded-xl bg-[#347928] text-white text-sm font-bold
                            hover:bg-[#235119] disabled:opacity-40 disabled:cursor-not-allowed
                            transition-all shadow-[0_4px_12px_rgba(52,121,40,0.20)] flex items-center gap-1.5">
                        <Plus className="w-4 h-4" /> Add
                    </button>
                </div>
            </div>

            {/* Selected symptoms panel */}
            {selected.length > 0 && (
                <div className="bg-[#FFFBE6] border-[1.5px] border-[#347928]/10 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-[#347928] flex items-center justify-center">
                                <span className="text-white text-[0.65rem] font-black">{selected.length}</span>
                            </div>
                            <p className="text-sm font-bold text-[#1a2e14]">Selected Symptoms</p>
                        </div>
                        <button
                            onClick={() => setShowSeverityPanel(p => !p)}
                            className="text-xs font-bold text-[#347928] flex items-center gap-1 hover:text-[#235119]">
                            <Filter className="w-3.5 h-3.5" />
                            {showSeverityPanel ? 'Hide Severity' : 'Set Severity'}
                        </button>
                    </div>

                    {showSeverityPanel ? (
                        <div className="space-y-2.5">
                            {selected.map(s => (
                                <div key={s.id} className="flex items-center gap-3 bg-white rounded-xl px-3.5 py-2.5 border border-[#347928]/08">
                                    <button
                                        onClick={() => onToggle(ALL_SYMPTOMS.find(a => a.id === s.id) || { id: s.id, name: s.name, category: s.category, icon: null })}
                                        className="w-5 h-5 rounded-full bg-[#347928]/10 hover:bg-red-50 flex items-center justify-center transition-colors flex-shrink-0">
                                        <X className="w-3 h-3 text-[#347928] hover:text-red-600" />
                                    </button>
                                    <span className="text-sm font-medium text-[#1a2e14] flex-1 min-w-0 truncate">{s.name}</span>
                                    <select
                                        value={s.severity}
                                        onChange={e => onUpdateSeverity(s.id, e.target.value as Severity)}
                                        className="text-xs font-bold px-2.5 py-1 rounded-lg border border-[#347928]/15 bg-[#FFFBE6]
                                            text-[#347928] focus:outline-none focus:border-[#347928] cursor-pointer">
                                        <option value="mild">Mild</option>
                                        <option value="moderate">Moderate</option>
                                        <option value="severe">Severe ⚠️</option>
                                    </select>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {selected.map(s => (
                                <span key={s.id}
                                    className="flex items-center gap-1.5 bg-[#347928] text-white text-xs font-medium px-3 py-1.5 rounded-full">
                                    {s.name}
                                    {s.severity === 'severe' && <span className="text-[#FCCD2A]">⚠️</span>}
                                    <button onClick={() => onToggle(ALL_SYMPTOMS.find(a => a.id === s.id) || { id: s.id, name: s.name, category: s.category, icon: null })}
                                        className="ml-0.5 hover:text-red-300 transition-colors">
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* CTA */}
            <button
                onClick={onAnalyze}
                disabled={selected.length === 0}
                className="w-full flex items-center justify-center gap-3 bg-[#347928] text-white
                    py-4 rounded-2xl font-bold text-base hover:bg-[#235119] active:scale-[0.98]
                    transition-all duration-200 shadow-[0_8px_28px_rgba(52,121,40,0.28)]
                    hover:shadow-[0_14px_36px_rgba(52,121,40,0.38)]
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:bg-[#347928] disabled:active:scale-100">
                <Activity className="w-5 h-5" />
                {selected.length === 0 ? 'Select at least one symptom' : `Analyze ${selected.length} Symptom${selected.length !== 1 ? 's' : ''}`}
                {selected.length > 0 && <ArrowRight className="w-5 h-5" />}
            </button>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 4 – Results
// ─────────────────────────────────────────────────────────────────────────────

function Step4Results({
    symptoms, diagnosis, onReset,
}: {
    symptoms: SelectedSymptom[];
    diagnosis: DiagnosisResult;
    onReset: () => void;
}) {
    const severityConfig = {
        low: {
            bg: 'bg-emerald-50', border: 'border-emerald-300',
            iconBg: 'bg-emerald-100', icon: <CheckCircle2 className="w-7 h-7 text-emerald-600" />,
            title: 'text-emerald-900', badge: 'bg-emerald-500',
            headline: 'Low Risk Detected',
        },
        medium: {
            bg: 'bg-amber-50', border: 'border-amber-300',
            iconBg: 'bg-amber-100', icon: <AlertTriangle className="w-7 h-7 text-amber-600" />,
            title: 'text-amber-900', badge: 'bg-amber-500',
            headline: 'Moderate Risk Detected',
        },
        high: {
            bg: 'bg-red-50', border: 'border-red-300',
            iconBg: 'bg-red-100', icon: <AlertTriangle className="w-7 h-7 text-red-600" />,
            title: 'text-red-900', badge: 'bg-red-500',
            headline: 'High Risk Detected',
        },
    }[diagnosis.severity];

    return (
        <div className="flex flex-col gap-5" style={{ animation: 'ealaga-up 0.4s ease both' }}>
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#C0EBA6]/50 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-[#347928]" />
                </div>
                <div>
                    <SectionLabel>Step 2 of 2</SectionLabel>
                    <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-xl leading-tight">Your Results</h2>
                </div>
            </div>

            {/* Progress */}
            <div className="w-full bg-[#C0EBA6]/30 rounded-full h-1.5">
                <div className="h-full bg-[#347928] rounded-full transition-all duration-500 w-full" />
            </div>

            {/* Risk banner */}
            <div className={`rounded-2xl border-[1.5px] ${severityConfig.bg} ${severityConfig.border} p-5`}>
                <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-2xl ${severityConfig.iconBg} flex items-center justify-center flex-shrink-0`}>
                        {severityConfig.icon}
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <h3 className={`font-['Playfair_Display'] font-black text-xl leading-tight ${severityConfig.title}`}>
                                {severityConfig.headline}
                            </h3>
                            <span className={`text-[0.62rem] font-black text-white px-3 py-0.5 rounded-full uppercase tracking-wide ${severityConfig.badge}`}>
                                {diagnosis.severity === 'low' ? 'LOW' : diagnosis.severity === 'medium' ? 'MEDIUM' : 'HIGH'}
                            </span>
                        </div>
                        <p className="text-xs font-bold text-[#556b4a] uppercase tracking-wide flex items-center gap-1.5 mb-2">
                            <Clock className="w-3 h-3" /> {diagnosis.urgency}
                        </p>
                        <p className="text-sm leading-relaxed text-[#1a2e14]">{diagnosis.advice}</p>
                    </div>
                </div>

                {/* Red flag alert */}
                {diagnosis.redFlags.length > 0 && (
                    <div className="mt-3.5 flex items-start gap-2.5 bg-red-100 border border-red-200 rounded-xl px-3.5 py-3">
                        <Zap className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-black text-red-700 uppercase tracking-wide mb-1">⚠️ Warning Symptoms Detected</p>
                            <p className="text-xs text-red-700 leading-relaxed">
                                <strong>{diagnosis.redFlags.join(', ')}</strong> — these symptoms may indicate a serious condition. Seek immediate medical attention.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Possible conditions */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-5 shadow-[0_2px_10px_rgba(52,121,40,0.05)]">
                <SectionLabel>Possible Conditions</SectionLabel>
                <p className="text-xs text-[#556b4a] mb-4">Based on your symptoms, sorted by likelihood. This is not a final diagnosis.</p>
                <div className="flex flex-col gap-3">
                    {diagnosis.conditions.map((cond, i) => (
                        <div key={cond.name} className={`rounded-xl p-4 border-[1.5px] transition-all
                            ${i === 0 ? 'border-[#347928]/25 bg-[#FFFBE6]' : 'border-[#347928]/08 bg-[#FFFBE6]/50'}`}>
                            <div className="flex items-start justify-between gap-3 mb-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-black
                                        ${i === 0 ? 'bg-[#347928] text-white' : 'bg-[#C0EBA6]/50 text-[#347928]'}`}>
                                        #{i + 1}
                                    </div>
                                    <p className="font-bold text-sm text-[#1a2e14] leading-tight">{cond.name}</p>
                                </div>
                                <div className="flex-shrink-0 text-right">
                                    <span className={`text-[0.62rem] font-black px-2.5 py-0.5 rounded-full
                                        ${cond.likelihood >= 0.75 ? 'bg-[#347928] text-white' :
                                          cond.likelihood >= 0.55 ? 'bg-amber-100 text-amber-700' :
                                                                    'bg-gray-100 text-gray-600'}`}>
                                        {Math.round(cond.likelihood * 100)}% match
                                    </span>
                                </div>
                            </div>
                            {/* Likelihood bar */}
                            <div className="w-full bg-[#C0EBA6]/20 rounded-full h-1 mb-2.5">
                                <div className={`h-full rounded-full transition-all duration-700 ${i === 0 ? 'bg-[#347928]' : 'bg-[#C0EBA6]'}`}
                                    style={{ width: `${cond.likelihood * 100}%` }} />
                            </div>
                            <p className="text-xs text-[#556b4a] leading-relaxed">{cond.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Your symptoms recap */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-5 shadow-[0_2px_10px_rgba(52,121,40,0.05)]">
                <SectionLabel>Your Reported Symptoms</SectionLabel>
                <div className="flex flex-wrap gap-2 mt-3">
                    {symptoms.map(s => (
                        <div key={s.id} className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border
                            ${s.severity === 'severe'   ? 'bg-red-50 text-red-700 border-red-200' :
                              s.severity === 'moderate' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                          'bg-[#C0EBA6]/40 text-[#235119] border-[#C0EBA6]'}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {s.name}
                            <span className="opacity-60 capitalize">· {s.severity}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Self-care tips */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 p-5 shadow-[0_2px_10px_rgba(52,121,40,0.05)]">
                <SectionLabel>Recommended Self-Care</SectionLabel>
                <div className="mt-3 space-y-2.5">
                    {diagnosis.selfCare.map((tip, i) => (
                        <div key={i} className="flex items-start gap-3">
                            <div className="w-5 h-5 rounded-lg bg-[#C0EBA6]/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <CheckCircle2 className="w-3 h-3 text-[#347928]" />
                            </div>
                            <p className="text-sm text-[#1a2e14] leading-relaxed">{tip}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
                {diagnosis.recommended_action === 'emergency' ? (
                    <div className="flex-1 flex items-center justify-center gap-2.5 bg-red-600 text-white
                        py-4 rounded-2xl font-bold text-sm shadow-[0_8px_28px_rgba(220,38,38,0.30)]">
                        <AlertTriangle className="w-5 h-5" />
                        Seek Emergency Care Now
                    </div>
                ) : (
                    <Link href={route('patient.consultation')}
                        className="flex-1 flex items-center justify-center gap-2.5 bg-[#347928] text-white
                            py-4 rounded-2xl font-bold text-sm hover:bg-[#235119] active:scale-[0.98]
                            transition-all shadow-[0_8px_28px_rgba(52,121,40,0.28)] no-underline">
                        <Stethoscope className="w-5 h-5" />
                        Consult a Doctor
                        <ArrowUpRight className="w-4 h-4" />
                    </Link>
                )}
                <Link href={route('patient.appointments')}
                    className="flex-1 flex items-center justify-center gap-2.5 bg-[#FCCD2A] text-[#1a2e14]
                        py-4 rounded-2xl font-bold text-sm hover:opacity-90 active:scale-[0.98]
                        transition-all shadow-[0_8px_24px_rgba(252,205,42,0.28)] no-underline">
                    <CalendarDays className="w-5 h-5" />
                    Book Appointment
                </Link>
            </div>

            <button
                onClick={onReset}
                className="w-full flex items-center justify-center gap-2.5 bg-white text-[#1a2e14]
                    py-3.5 rounded-2xl font-semibold text-sm border-[1.5px] border-[#347928]/12
                    hover:border-[#C0EBA6] hover:bg-[#FFFBE6] active:scale-[0.98]
                    transition-all shadow-[0_2px_10px_rgba(52,121,40,0.06)]">
                <RotateCcw className="w-4 h-4 text-[#347928]" />
                Start New Check
            </button>

            {/* Disclaimer footer */}
            <div className="flex items-start gap-2.5 bg-[#C0EBA6]/20 border border-[#C0EBA6] rounded-xl px-4 py-3">
                <Info className="w-4 h-4 text-[#347928] flex-shrink-0 mt-0.5" />
                <p className="text-xs text-[#556b4a] leading-relaxed">
                    <strong className="text-[#347928]">Reminder:</strong> These results are for informational purposes only and are not a substitute for professional medical advice, diagnosis, or treatment. Always consult a licensed healthcare professional.
                </p>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Symptom Checker Content
// ─────────────────────────────────────────────────────────────────────────────

type CheckerStep = 'intro' | 'select' | 'analyzing' | 'results';

function SymptomCheckerContent({ pastChecks }: { pastChecks: SymptomCheck[] }) {
    const [step, setStep] = useState<CheckerStep>('intro');
    const [selected, setSelected] = useState<SelectedSymptom[]>([]);
    const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
    const [historyTab, setHistoryTab] = useState(false);

    const handleToggle = (symptom: SymptomDef) => {
        const exists = selected.find(s => s.id === symptom.id);
        if (exists) {
            setSelected(selected.filter(s => s.id !== symptom.id));
        } else {
            setSelected([...selected, { id: symptom.id, name: symptom.name, severity: 'moderate', category: symptom.category }]);
        }
    };

    const handleCustomAdd = (name: string) => {
        const id = name.toLowerCase().replace(/\s+/g, '_');
        if (selected.find(s => s.id === id)) return;
        setSelected([...selected, { id, name, severity: 'moderate', category: 'general' }]);
    };

    const handleSeverity = (id: string, sev: Severity) => {
        setSelected(selected.map(s => s.id === id ? { ...s, severity: sev } : s));
    };

    const handleAnalyze = () => {
        setStep('analyzing');
    };

    const handleAnalysisDone = () => {
        const result = computeDiagnosis(selected);
        setDiagnosis(result);
        setStep('results');
        // TODO: POST to /api/symptom-checks with { symptoms, suggested_conditions, advice, severity }
    };

    const handleReset = () => {
        setSelected([]);
        setDiagnosis(null);
        setStep('intro');
        setHistoryTab(false);
    };

    return (
        <div className="flex flex-col gap-6 pb-6">
            {/* Tab switcher – only shown on intro */}
            {step === 'intro' && (
                <div className="flex gap-1 bg-white border-[1.5px] border-[#347928]/08 rounded-xl p-1 shadow-[0_2px_8px_rgba(52,121,40,0.05)]">
                    <button
                        onClick={() => setHistoryTab(false)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all
                            ${!historyTab ? 'bg-[#347928] text-white shadow-[0_4px_12px_rgba(52,121,40,0.22)]' : 'text-[#556b4a] hover:text-[#347928]'}`}>
                        <Activity className="w-4 h-4" /> New Check
                    </button>
                    <button
                        onClick={() => setHistoryTab(true)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all
                            ${historyTab ? 'bg-[#347928] text-white shadow-[0_4px_12px_rgba(52,121,40,0.22)]' : 'text-[#556b4a] hover:text-[#347928]'}`}>
                        <History className="w-4 h-4" /> Past Checks
                        {pastChecks.length > 0 && (
                            <span className={`text-[0.62rem] font-black px-1.5 py-0.5 rounded-full ${historyTab ? 'bg-white/25 text-white' : 'bg-[#347928]/10 text-[#347928]'}`}>
                                {pastChecks.length}
                            </span>
                        )}
                    </button>
                </div>
            )}

            {/* History view */}
            {step === 'intro' && historyTab && (
                <div style={{ animation: 'ealaga-up 0.35s ease both' }}>
                    {pastChecks.length > 0 ? (
                        <>
                            <div className="flex items-center justify-between mb-3">
                                <SectionLabel>Check History</SectionLabel>
                                <span className="text-xs text-[#556b4a]">{pastChecks.length} total record{pastChecks.length !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="flex flex-col gap-3">
                                {pastChecks.map(c => <PastCheckCard key={c.id} check={c} />)}
                            </div>
                        </>
                    ) : (
                        <div className="bg-white rounded-2xl border-[1.5px] border-dashed border-[#347928]/20 p-10
                            flex flex-col items-center text-center gap-3">
                            <div className="w-14 h-14 rounded-2xl bg-[#C0EBA6]/40 flex items-center justify-center text-2xl">📋</div>
                            <div>
                                <p className="font-bold text-sm text-[#1a2e14]">No past checks yet</p>
                                <p className="text-xs text-[#556b4a] mt-0.5 leading-relaxed max-w-[200px] mx-auto">
                                    Your symptom check history will appear here after your first check.
                                </p>
                            </div>
                            <button onClick={() => setHistoryTab(false)}
                                className="text-xs font-bold text-white bg-[#347928] px-4 py-2 rounded-xl
                                    hover:bg-[#235119] transition-colors shadow-[0_4px_12px_rgba(52,121,40,0.22)]">
                                Start First Check
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Steps */}
            {step === 'intro' && !historyTab && <Step1Disclaimer onStart={() => setStep('select')} />}
            {step === 'select' && (
                <Step2Selection
                    selected={selected}
                    onToggle={handleToggle}
                    onUpdateSeverity={handleSeverity}
                    onCustomAdd={handleCustomAdd}
                    onBack={() => setStep('intro')}
                    onAnalyze={handleAnalyze}
                />
            )}
            {step === 'analyzing' && <AnalysisLoader onDone={handleAnalysisDone} />}
            {step === 'results' && diagnosis && (
                <Step4Results symptoms={selected} diagnosis={diagnosis} onReset={handleReset} />
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export default function SymptomChecker() {
    const {
        auth,
        pastChecks = [],
        notifications = 0,
    } = usePage<PageProps>().props;

    const user = auth.user;

    const [booting, setBooting] = useState(true);
    useEffect(() => {
        const t = setTimeout(() => setBooting(false), 1600);
        return () => clearTimeout(t);
    }, []);

    const activeTab: TabId = 'symptom-checker';

    if (booting) return <LoadingScreen />;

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
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
    `;

    return (
        <>
            <Head title="Symptom Checker – eAlaga" />
            <style>{CSS}</style>

            {/* ══════════════════════════════════════════════════════════════
                DESKTOP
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
                        <div className="w-9 h-9 bg-[#347928] rounded-xl flex items-center justify-center shadow-[0_4px_14px_rgba(52,121,40,0.25)]">
                            <Stethoscope className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex flex-col leading-tight">
                            <span className="font-['Playfair_Display'] font-black text-[1.2rem] text-[#347928] tracking-tight">eAlaga</span>
                            <span className="hidden lg:block text-[0.52rem] text-[#556b4a] font-medium tracking-[0.06em] uppercase">
                                Affordable Healthcare Anytime, Anywhere
                            </span>
                        </div>
                    </Link>

                    {/* Nav items */}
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
                <main className="mt-[65px] flex-1 px-6 lg:px-10 xl:px-16 py-7 max-w-[1000px] mx-auto w-full">
                    <SymptomCheckerContent pastChecks={pastChecks} />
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
                MOBILE
            ══════════════════════════════════════════════════════════════ */}
            <div className="flex flex-col min-h-screen bg-[#FFFBE6] md:hidden">

                {/* Mobile top bar */}
                <header className="fixed top-0 left-0 right-0 z-40
                    flex items-center justify-between px-4 py-3
                    bg-[#FFFBE6]/96 backdrop-blur-lg
                    border-b-[1.5px] border-[#347928]/10
                    shadow-[0_4px_20px_rgba(52,121,40,0.07)]">
                    <Link href={route('patient.dashboard')} className="flex items-center gap-2 no-underline">
                        <div className="w-8 h-8 bg-[#347928] rounded-lg flex items-center justify-center shadow-[0_3px_10px_rgba(52,121,40,0.25)]">
                            <Stethoscope className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-['Playfair_Display'] font-black text-[1.1rem] text-[#347928] tracking-tight">eAlaga</span>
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
                    <h1 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-lg">Symptom Checker</h1>
                    <p className="text-[0.6rem] text-[#556b4a] font-medium">Preliminary health screening tool</p>
                </div>

                {/* Mobile main */}
                <main className="flex-1 px-4 pt-[108px] pb-[76px] overflow-y-auto">
                    <SymptomCheckerContent pastChecks={pastChecks} />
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