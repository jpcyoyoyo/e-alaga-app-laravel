/**
 * eAlaga – Patient Health Information Page
 * File: resources/js/pages/patient/health-information.tsx
 *
 * Routing (Inertia / Ziggy):
 *   route('patient.dashboard')
 *   route('patient.consultation')
 *   route('patient.appointments')
 *   route('patient.symptom-checker')
 *   route('patient.health-information')
 *   route('logout')  → POST via router.post()
 *
 * Props injected by Laravel controller via Inertia::render():
 *   auth.user          – AuthUser
 *   healthInfos        – HealthInfo[]   (paginated, from health_infos table)
 *   featuredArticle    – HealthInfo | null
 *   notifications      – number
 *
 * DB table: health_infos
 *   id, title, category (illness|prevention|remedy), content, metadata JSON, created_by, created_at
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, MessageSquare, CalendarDays, Activity, BookOpen,
    LogOut, Bell, ChevronDown, User, Stethoscope, Search, X,
    ArrowLeft, ChevronRight, Shield, Leaf, Clock, Tag,
    AlertCircle, Home, ExternalLink, BookMarked, Sparkles,
    Filter, Grid3X3, List, TrendingUp, Heart,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Types  (aligned with DB schema)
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

interface HealthInfoMeta {
    symptoms?: string[];
    tags?: string[];
    severity?: 'low' | 'medium' | 'high';
    read_time?: number; // minutes
    home_remedies?: string[];
    prevention_tips?: string[];
    when_to_seek_help?: string[];
}

interface HealthInfo {
    id: number;
    title: string;
    category: 'illness' | 'prevention' | 'remedy';
    content: string;
    metadata?: HealthInfoMeta;
    created_at: string;
}

interface PageProps {
    auth: { user: AuthUser };
    healthInfos: HealthInfo[];
    featuredArticle?: HealthInfo | null;
    notifications: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Static fallback data  (mirrors what the Laravel seeder / controller sends)
// ─────────────────────────────────────────────────────────────────────────────

const FALLBACK_ARTICLES: HealthInfo[] = [
    {
        id: 1,
        title: 'Understanding the Common Cold',
        category: 'illness',
        content: `The common cold is a viral infection of the upper respiratory tract, typically caused by rhinoviruses. It is one of the most frequent illnesses in the Philippines, especially during the rainy season.\n\nSymptoms usually appear 1–3 days after exposure and may include sneezing, runny or stuffy nose, sore throat, mild cough, and low-grade fever. Most colds resolve on their own within 7–10 days.\n\nComplications such as sinusitis or ear infections can develop, particularly in children and elderly individuals. Seek medical attention if symptoms worsen after 3 days or persist beyond 2 weeks.`,
        metadata: {
            symptoms: ['Sneezing', 'Runny nose', 'Sore throat', 'Mild cough', 'Low-grade fever'],
            tags: ['Viral', 'Upper respiratory', 'Self-limiting'],
            severity: 'low',
            read_time: 4,
            home_remedies: ['Rest and hydration', 'Saline nasal rinse', 'Honey-lemon tea', 'Steam inhalation', 'Salt-water gargle'],
            when_to_seek_help: ['Fever above 39°C lasting more than 3 days', 'Difficulty breathing', 'Symptoms worsening after 3 days', 'Severe ear pain or headache'],
        },
        created_at: '2025-01-15T08:00:00Z',
    },
    {
        id: 2,
        title: 'Fever: When to Worry',
        category: 'illness',
        content: `Fever is the body's natural immune response to infection, signaling that your immune system is actively fighting pathogens. A body temperature above 37.5°C (99.5°F) is generally considered a fever in Filipino clinical practice.\n\nMild fevers (37.5–38.5°C) often require only rest, fluids, and monitoring. Moderate fevers (38.5–39.5°C) may warrant paracetamol and continued monitoring. High fevers (above 39.5°C) can signal serious infections and require medical evaluation.\n\nIn infants under 3 months, any fever warrants immediate medical attention. Dengue fever, typhoid, and malaria are serious febrile illnesses common in the Philippines that require prompt diagnosis.`,
        metadata: {
            symptoms: ['Body temperature >37.5°C', 'Chills', 'Sweating', 'Headache', 'Muscle aches', 'Loss of appetite'],
            tags: ['Fever', 'Infection', 'Emergency signs'],
            severity: 'medium',
            read_time: 5,
            home_remedies: ['Lukewarm sponge bath', 'Increase fluid intake', 'Rest in a cool room', 'Paracetamol as directed'],
            when_to_seek_help: ['Fever above 39.5°C', 'Rash accompanying fever', 'Difficulty breathing', 'Seizures', 'Stiff neck', 'Infants under 3 months with any fever'],
        },
        created_at: '2025-01-20T08:00:00Z',
    },
    {
        id: 3,
        title: 'Proper Handwashing Technique',
        category: 'prevention',
        content: `Handwashing with soap and water is one of the most effective public health interventions known. It can reduce diarrheal diseases by up to 50% and respiratory illnesses by up to 21%.\n\nThe WHO recommends a 20-second handwashing technique: wet hands, apply soap, lather and scrub all surfaces including back of hands, between fingers, and under nails, rinse thoroughly, and dry with a clean towel.\n\nKey moments to wash hands: before and after preparing food, before eating, after using the toilet, after coughing or sneezing, after caring for sick individuals, and after handling animals.`,
        metadata: {
            tags: ['Hygiene', 'Prevention', 'Infection control'],
            severity: 'low',
            read_time: 3,
            prevention_tips: ['Wash for at least 20 seconds', 'Use alcohol-based sanitizer when soap is unavailable', 'Teach children proper technique early', 'Keep hand sanitizer accessible at home and work'],
        },
        created_at: '2025-02-01T08:00:00Z',
    },
    {
        id: 4,
        title: 'Nutrition for Immune Health',
        category: 'prevention',
        content: `A nutrient-rich diet is foundational to a strong immune system. In the Philippine context, locally available foods can provide excellent immune support at low cost.\n\nVitamin C from calamansi, guava, and papaya supports immune cell function. Zinc from seafood, legumes, and nuts aids in immune response. Vitamin A from malunggay, kamote tops, and squash supports the integrity of mucous membranes—our first line of defense.\n\nAim for a balanced plate (Pinggang Pinoy): half vegetables and fruits, one-quarter grains, and one-quarter protein. Limit ultra-processed foods, excessive sugar, and saturated fats, which can impair immune function.`,
        metadata: {
            tags: ['Nutrition', 'Immune system', 'Diet', 'Filipino foods'],
            severity: 'low',
            read_time: 6,
            prevention_tips: ['Eat malunggay regularly—it is a nutritional powerhouse', 'Include fermented foods like yogurt for gut health', 'Stay hydrated with at least 8 glasses of water daily', 'Limit alcohol and avoid smoking'],
        },
        created_at: '2025-02-10T08:00:00Z',
    },
    {
        id: 5,
        title: 'Ginger Tea for Sore Throat',
        category: 'remedy',
        content: `Ginger (luya) has been used in traditional Filipino and Asian medicine for centuries. Modern research confirms its anti-inflammatory and antimicrobial properties, making it effective for mild sore throats and respiratory discomfort.\n\nTo prepare: slice fresh ginger (about 1-inch piece), simmer in 2 cups of water for 10 minutes, strain, and add honey and calamansi juice to taste. Drink warm, 2–3 times daily.\n\nHoney has natural antibacterial properties and soothes the throat lining. Calamansi provides Vitamin C. This remedy is safe for adults and children over 1 year old. Avoid giving honey to infants under 12 months due to risk of botulism.`,
        metadata: {
            tags: ['Home remedy', 'Ginger', 'Sore throat', 'Traditional medicine'],
            severity: 'low',
            read_time: 3,
            home_remedies: ['Fresh ginger and honey tea', 'Calamansi juice with warm water', 'Guava leaf gargle', 'Turmeric (luyang dilaw) in warm milk'],
            when_to_seek_help: ['Sore throat lasting more than 1 week', 'Difficulty swallowing or breathing', 'High fever accompanying sore throat', 'Swollen lymph nodes in the neck'],
        },
        created_at: '2025-02-15T08:00:00Z',
    },
    {
        id: 6,
        title: 'Managing Diabetes at Home',
        category: 'illness',
        content: `Diabetes mellitus is among the top 10 causes of death in the Philippines, with Type 2 diabetes being the most prevalent. Effective self-management can significantly reduce complications and improve quality of life.\n\nBlood sugar monitoring, adherence to medications, and lifestyle modification form the cornerstone of management. Target fasting blood glucose is typically 80–130 mg/dL, though your doctor will set personalized goals.\n\nDietary adjustments for Filipinos: choose brown rice over white rice, increase vegetable intake, limit sugary drinks including juice and soda, and watch portion sizes. Regular moderate exercise—such as brisk walking for 30 minutes most days—improves insulin sensitivity substantially.`,
        metadata: {
            symptoms: ['Frequent urination', 'Excessive thirst', 'Unexplained weight loss', 'Blurred vision', 'Slow-healing wounds', 'Fatigue'],
            tags: ['Chronic disease', 'Diabetes', 'Self-management', 'Filipino diet'],
            severity: 'high',
            read_time: 7,
            when_to_seek_help: ['Blood sugar above 250 mg/dL', 'Non-healing wound or foot ulcer', 'Blurred vision', 'Chest pain or shortness of breath', 'Signs of hypoglycemia (shakiness, cold sweats, confusion)'],
        },
        created_at: '2025-03-01T08:00:00Z',
    },
    {
        id: 7,
        title: 'Exercise for Cardiovascular Health',
        category: 'prevention',
        content: `Cardiovascular disease is the leading cause of death in the Philippines. Regular physical activity is one of the most powerful tools for prevention and management.\n\nThe WHO recommends at least 150 minutes of moderate-intensity aerobic activity per week for adults. This can be achieved through brisk walking, swimming, cycling, or dancing—all affordable and accessible activities for most Filipinos.\n\nResistance training 2–3 times per week builds muscle mass, improves metabolism, and supports bone health. Even simple activities like taking the stairs, walking to the market, or playing with children count toward your daily movement goals. Start slowly and gradually increase intensity.`,
        metadata: {
            tags: ['Exercise', 'Heart health', 'Cardiovascular', 'Prevention'],
            severity: 'low',
            read_time: 5,
            prevention_tips: ['Walk for at least 30 minutes daily', 'Choose stairs over elevators', 'Stretch for 10 minutes each morning', 'Join a local sports group or fitness class', 'Monitor heart rate during exercise'],
        },
        created_at: '2025-03-10T08:00:00Z',
    },
    {
        id: 8,
        title: 'Aloe Vera for Minor Burns & Skin',
        category: 'remedy',
        content: `Aloe vera (sabila) is widely cultivated in the Philippines and has well-documented soothing and wound-healing properties. The gel from fresh leaves contains compounds that reduce inflammation and support skin regeneration.\n\nFor minor burns (first-degree only): cool the area with running water for 10–20 minutes first, then apply fresh aloe vera gel to the affected area. Do not apply to open wounds or blisters.\n\nAloe vera is also effective for sunburn relief, insect bites, and mild skin irritation. Keep a potted plant at home for ready access. Refrigerated gel provides additional cooling relief. Always perform a patch test first if you have sensitive skin.`,
        metadata: {
            tags: ['Home remedy', 'Aloe vera', 'Skin care', 'Minor burns'],
            severity: 'low',
            read_time: 4,
            home_remedies: ['Fresh aloe vera gel from plant', 'Cool water rinse first for burns', 'Coconut oil for dry skin', 'Papaya leaves compress for bruises'],
            when_to_seek_help: ['Burns larger than 3 inches', 'Burns on face, hands, feet, or genitals', 'Deep or charred burns', 'Blistering covering large areas', 'Signs of infection (redness, pus, fever)'],
        },
        created_at: '2025-03-20T08:00:00Z',
    },
    {
        id: 9,
        title: 'Mental Health: Recognizing Anxiety',
        category: 'illness',
        content: `Anxiety disorders are among the most common mental health conditions worldwide, yet remain significantly under-diagnosed in the Philippines due to stigma and limited access to mental health services.\n\nAnxiety goes beyond normal worry. Signs of an anxiety disorder include persistent, excessive worry that is difficult to control, physical symptoms such as rapid heartbeat, sweating, trembling, and shortness of breath, avoidance of situations that trigger anxiety, and significant interference with daily functioning.\n\nThe Philippines' Mental Health Act (RA 11036) guarantees access to mental health services. eAlaga can connect you to a licensed counselor or psychiatrist for confidential consultation. Remember: seeking help is a sign of strength, not weakness.`,
        metadata: {
            symptoms: ['Persistent worry', 'Restlessness', 'Rapid heartbeat', 'Difficulty sleeping', 'Muscle tension', 'Avoidance behavior'],
            tags: ['Mental health', 'Anxiety', 'Emotional wellness'],
            severity: 'medium',
            read_time: 6,
            when_to_seek_help: ['Anxiety interfering with work or relationships', 'Panic attacks', 'Using alcohol or drugs to cope', 'Thoughts of self-harm'],
        },
        created_at: '2025-04-01T08:00:00Z',
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Constants & helpers
// ─────────────────────────────────────────────────────────────────────────────

type CategoryFilter = 'all' | 'illness' | 'prevention' | 'remedy';
type ViewMode = 'grid' | 'list';
type TabId = 'dashboard' | 'consultations' | 'appointments' | 'symptom-checker' | 'health-info';

const CAT_CONFIG = {
    illness: {
        label: 'Illness',
        icon: <Leaf className="w-4 h-4" />,
        emoji: '🦠',
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        activeBg: 'bg-red-600',
        activeText: 'text-white',
        dot: 'bg-red-500',
    },
    prevention: {
        label: 'Prevention',
        icon: <Shield className="w-4 h-4" />,
        emoji: '🛡️',
        bg: 'bg-sky-50',
        text: 'text-sky-700',
        border: 'border-sky-200',
        activeBg: 'bg-sky-600',
        activeText: 'text-white',
        dot: 'bg-sky-500',
    },
    remedy: {
        label: 'Home Remedy',
        icon: <Leaf className="w-4 h-4" />,
        emoji: '🌿',
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        activeBg: 'bg-emerald-600',
        activeText: 'text-white',
        dot: 'bg-emerald-500',
    },
};

const SEVERITY_BADGE = {
    low:    'text-emerald-700 bg-emerald-50 border-emerald-200',
    medium: 'text-amber-700 bg-amber-50 border-amber-200',
    high:   'text-red-700 bg-red-50 border-red-200',
};

const NAV: Array<{ id: TabId; label: string; mobileLabel: string; icon: React.ReactNode; route: string }> = [
    { id: 'dashboard',       label: 'Dashboard',       mobileLabel: 'Home',     icon: <LayoutDashboard className="w-[18px] h-[18px]" />, route: 'patient.dashboard' },
    { id: 'consultations',   label: 'Consultations',   mobileLabel: 'Consult',  icon: <MessageSquare   className="w-[18px] h-[18px]" />, route: 'patient.consultation' },
    { id: 'appointments',    label: 'Appointments',    mobileLabel: 'Schedule', icon: <CalendarDays    className="w-[18px] h-[18px]" />, route: 'patient.appointments' },
    { id: 'symptom-checker', label: 'Symptom Checker', mobileLabel: 'Symptoms', icon: <Activity        className="w-[18px] h-[18px]" />, route: 'patient.symptom-checker' },
    { id: 'health-info',     label: 'Health Info',     mobileLabel: 'Health',   icon: <BookOpen        className="w-[18px] h-[18px]" />, route: 'patient.health-information' },
];

function formatDate(dt: string) {
    return new Date(dt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}
function readTime(content: string, meta?: HealthInfoMeta) {
    if (meta?.read_time) return `${meta.read_time} min read`;
    const words = content.split(/\s+/).length;
    return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

// ─────────────────────────────────────────────────────────────────────────────
// CSS  (keyframes, custom animations)
// ─────────────────────────────────────────────────────────────────────────────

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&display=swap');

@keyframes ealaga-ring {
    0%,100% { transform: scale(1); opacity: 0.6; }
    50%      { transform: scale(1.08); opacity: 1; }
}
@keyframes ealaga-sweep {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
}
@keyframes ealaga-dot {
    0%,80%,100% { transform: scale(0.55); opacity: 0.35; }
    40%         { transform: scale(1);    opacity: 1; }
}
@keyframes ealaga-up {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
}
@keyframes ealaga-fade-in {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
}
@keyframes ealaga-slide-in {
    from { opacity: 0; transform: translateX(-6px); }
    to   { opacity: 1; transform: translateX(0); }
}
@keyframes shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position: 200% 0; }
}

.ealaga-card-enter { animation: ealaga-fade-in 0.35s ease both; }
.ealaga-detail-enter { animation: ealaga-slide-in 0.3s ease both; }

.bottom-nav { padding-bottom: env(safe-area-inset-bottom, 0); }

.skel-shimmer {
    background: linear-gradient(90deg, rgba(52,121,40,0.07) 25%, rgba(52,121,40,0.13) 50%, rgba(52,121,40,0.07) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.6s infinite;
}

/* Article content prose */
.hi-prose h2 { font-family: 'Playfair Display', serif; font-size: 1.2rem; font-weight: 800; color: #1a2e14; margin: 1.5rem 0 0.5rem; }
.hi-prose p  { color: #374151; line-height: 1.75; margin-bottom: 1rem; font-size: 0.92rem; }
.hi-prose ul { list-style: disc; padding-left: 1.4rem; margin-bottom: 1rem; }
.hi-prose li { color: #374151; font-size: 0.9rem; line-height: 1.6; margin-bottom: 0.3rem; }

.nav-active-bar {
    position: absolute; bottom: -3px; left: 50%; transform: translateX(-50%);
    width: 24px; height: 2.5px; border-radius: 9999px; background: #FCCD2A;
}
`;

// ─────────────────────────────────────────────────────────────────────────────
// Loading Screen  (full-page)
// ─────────────────────────────────────────────────────────────────────────────

function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#FFFBE6]"
            aria-label="Loading eAlaga Health Information">
            <div style={{ animation: 'ealaga-ring 2s ease-in-out infinite', background: 'rgba(192,235,166,0.35)' }}
                className="w-32 h-32 rounded-full flex items-center justify-center">
                <div className="w-[84px] h-[84px] rounded-[22px] bg-[#347928] flex items-center justify-center relative overflow-hidden shadow-[0_12px_40px_rgba(52,121,40,0.35)]">
                    <div style={{ animation: 'ealaga-sweep 2.4s linear infinite', background: 'conic-gradient(from 0deg, transparent 0%, rgba(255,251,230,0.8) 50%, transparent 100%)' }}
                        className="absolute inset-0 opacity-20" />
                    <BookOpen className="w-10 h-10 text-white relative z-10" />
                </div>
            </div>
            <div className="mt-5 text-center" style={{ animation: 'ealaga-up 0.6s ease both' }}>
                <p className="font-['Playfair_Display'] font-black text-[#347928] text-[1.6rem] leading-tight tracking-tight">eAlaga</p>
                <p className="text-[0.58rem] text-[#556b4a] font-medium uppercase tracking-[0.14em] mt-0.5">Affordable Healthcare Anytime, Anywhere</p>
            </div>
            <div className="mt-7 flex flex-col items-center gap-2.5" style={{ animation: 'ealaga-up 0.6s 0.15s ease both' }}>
                <div className="flex gap-1.5">
                    {[0, 1, 2].map(i => (
                        <span key={i} className="w-2 h-2 rounded-full bg-[#347928]"
                            style={{ animation: `ealaga-dot 1.4s ease-in-out infinite`, animationDelay: `${i * 0.18}s` }} />
                    ))}
                </div>
                <p className="text-[#556b4a] text-sm font-medium">Loading health articles…</p>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section loader  (skeleton cards)
// ─────────────────────────────────────────────────────────────────────────────

function SectionLoader() {
    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-[#347928]/08 p-5 flex flex-col gap-3"
                    style={{ animationDelay: `${i * 0.06}s` }}>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl skel-shimmer" />
                        <div className="flex-1">
                            <div className="h-3 w-16 rounded-full skel-shimmer mb-2" />
                            <div className="h-2 w-10 rounded-full skel-shimmer" />
                        </div>
                    </div>
                    <div className="h-5 w-4/5 rounded-lg skel-shimmer" />
                    <div className="space-y-1.5">
                        <div className="h-2.5 w-full rounded-full skel-shimmer" />
                        <div className="h-2.5 w-11/12 rounded-full skel-shimmer" />
                        <div className="h-2.5 w-3/4 rounded-full skel-shimmer" />
                    </div>
                    <div className="h-2 w-20 rounded-full skel-shimmer mt-auto" />
                </div>
            ))}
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
        const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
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
                        <div>
                            <p className="font-bold text-white text-sm leading-tight">{user.first_name} {user.last_name}</p>
                            <p className="text-white/65 text-[0.65rem] capitalize">{user.type}</p>
                        </div>
                    </div>
                    <div className="p-2">
                        <button
                            onClick={() => router.post(route('logout'))}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-600
                                hover:bg-red-50 transition-colors text-sm font-semibold">
                            <LogOut className="w-4 h-4" /> Sign Out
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

function NotifBell({ count }: { count: number }) {
    return (
        <button className="relative w-9 h-9 flex items-center justify-center rounded-xl
            bg-white border-[1.5px] border-[#347928]/12 hover:border-[#C0EBA6] transition-colors
            shadow-[0_2px_8px_rgba(52,121,40,0.06)] focus:outline-none">
            <Bell className="w-4 h-4 text-[#556b4a]" />
            {count > 0 && (
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-[#FCCD2A] rounded-full
                    flex items-center justify-center text-[0.5rem] font-black text-[#1a2e14]
                    shadow-[0_2px_6px_rgba(252,205,42,0.5)] min-w-[18px] min-h-[18px]">
                    {count > 9 ? '9+' : count}
                </span>
            )}
        </button>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section label  (consistent with dashboard)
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
// Article card  (grid view)
// ─────────────────────────────────────────────────────────────────────────────

function ArticleCard({ article, onClick, index }: { article: HealthInfo; onClick: () => void; index: number }) {
    const cat = CAT_CONFIG[article.category];
    const sev = article.metadata?.severity;
    const tags = article.metadata?.tags?.slice(0, 2) ?? [];

    return (
        <button
            onClick={onClick}
            className="ealaga-card-enter text-left w-full group bg-white rounded-2xl border-[1.5px] border-[#347928]/08
                hover:border-[#C0EBA6] hover:shadow-[0_10px_36px_rgba(52,121,40,0.12)]
                transition-all duration-300 hover:-translate-y-0.5 overflow-hidden flex flex-col"
            style={{ animationDelay: `${index * 0.05}s` }}>

            {/* Category color band */}
            <div className={`h-1.5 w-full ${cat.dot}`} />

            <div className="p-5 flex flex-col flex-1 gap-3">
                {/* Header row */}
                <div className="flex items-start gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${cat.bg}`}>
                        {cat.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className={`text-[0.6rem] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border ${cat.bg} ${cat.text} ${cat.border}`}>
                                {cat.label}
                            </span>
                            {sev && (
                                <span className={`text-[0.58rem] font-bold px-1.5 py-0.5 rounded-full border capitalize ${SEVERITY_BADGE[sev]}`}>
                                    {sev} risk
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-1 text-[0.62rem] text-[#556b4a]">
                            <Clock className="w-3 h-3" />
                            {readTime(article.content, article.metadata)}
                        </div>
                    </div>
                </div>

                {/* Title */}
                <h3 className="font-['Playfair_Display'] font-bold text-[1.02rem] text-[#1a2e14] leading-snug
                    group-hover:text-[#347928] transition-colors line-clamp-2">
                    {article.title}
                </h3>

                {/* Excerpt */}
                <p className="text-xs text-[#556b4a] leading-relaxed line-clamp-3 flex-1">
                    {article.content.split('\n')[0]}
                </p>

                {/* Tags */}
                {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                        {tags.map(tag => (
                            <span key={tag} className="text-[0.58rem] bg-[#C0EBA6]/30 text-[#235119] px-2 py-0.5 rounded-full font-medium">
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-1 border-t border-[#347928]/06">
                    <span className="text-[0.6rem] text-[#556b4a]/60">{formatDate(article.created_at)}</span>
                    <span className="flex items-center gap-1 text-[0.65rem] font-bold text-[#347928]
                        group-hover:gap-1.5 transition-all">
                        Read article <ChevronRight className="w-3 h-3" />
                    </span>
                </div>
            </div>
        </button>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Article row  (list view)
// ─────────────────────────────────────────────────────────────────────────────

function ArticleRow({ article, onClick, index }: { article: HealthInfo; onClick: () => void; index: number }) {
    const cat = CAT_CONFIG[article.category];
    const sev = article.metadata?.severity;

    return (
        <button
            onClick={onClick}
            className="ealaga-card-enter text-left w-full group bg-white rounded-2xl border-[1.5px] border-[#347928]/08
                hover:border-[#C0EBA6] hover:shadow-[0_6px_24px_rgba(52,121,40,0.09)]
                transition-all duration-250 flex items-center gap-4 p-4"
            style={{ animationDelay: `${index * 0.04}s` }}>

            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${cat.bg}`}>
                {cat.emoji}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className={`text-[0.6rem] font-bold uppercase px-2 py-0.5 rounded-full border ${cat.bg} ${cat.text} ${cat.border}`}>
                        {cat.label}
                    </span>
                    {sev && <span className={`text-[0.58rem] font-bold px-1.5 py-0.5 rounded-full border capitalize ${SEVERITY_BADGE[sev]}`}>{sev}</span>}
                </div>
                <p className="font-bold text-sm text-[#1a2e14] leading-snug line-clamp-1 group-hover:text-[#347928] transition-colors">
                    {article.title}
                </p>
                <p className="text-xs text-[#556b4a] mt-0.5 line-clamp-1">{article.content.split('\n')[0]}</p>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <span className="text-[0.62rem] text-[#556b4a]/60">{readTime(article.content, article.metadata)}</span>
                <ChevronRight className="w-4 h-4 text-[#347928] group-hover:translate-x-0.5 transition-transform" />
            </div>
        </button>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Article Detail View
// ─────────────────────────────────────────────────────────────────────────────

function ArticleDetail({ article, onBack }: { article: HealthInfo; onBack: () => void }) {
    const cat = CAT_CONFIG[article.category];
    const meta = article.metadata;
    const paragraphs = article.content.split('\n').filter(p => p.trim());

    return (
        <div className="ealaga-detail-enter">
            {/* Back button */}
            <button onClick={onBack}
                className="flex items-center gap-2 text-[#347928] font-bold text-sm mb-6
                    hover:gap-3 transition-all group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                Back to Articles
            </button>

            {/* Hero card */}
            <div className="bg-white rounded-2xl border-[1.5px] border-[#347928]/08 overflow-hidden mb-6
                shadow-[0_4px_20px_rgba(52,121,40,0.07)]">

                {/* Top color band */}
                <div className={`h-2 w-full ${cat.dot}`} />

                <div className="p-6 md:p-8">
                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                        <span className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${cat.bg} ${cat.text} ${cat.border}`}>
                            {cat.icon} {cat.label}
                        </span>
                        {meta?.severity && (
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border capitalize ${SEVERITY_BADGE[meta.severity]}`}>
                                {meta.severity} risk
                            </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-[#556b4a] ml-auto">
                            <Clock className="w-3.5 h-3.5" /> {readTime(article.content, meta)}
                        </span>
                    </div>

                    {/* Title */}
                    <h1 className="font-['Playfair_Display'] font-black text-[1.6rem] md:text-[1.9rem] text-[#1a2e14] leading-tight mb-2">
                        {article.title}
                    </h1>
                    <p className="text-xs text-[#556b4a]/70 mb-6">Published {formatDate(article.created_at)} · eAlaga Health Information</p>

                    {/* Tags */}
                    {meta?.tags && (
                        <div className="flex flex-wrap gap-1.5 mb-6">
                            {meta.tags.map(tag => (
                                <span key={tag} className="flex items-center gap-1 text-[0.65rem] bg-[#C0EBA6]/30 text-[#235119] px-2.5 py-1 rounded-full font-medium">
                                    <Tag className="w-2.5 h-2.5" /> {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Article body */}
                    <div className="hi-prose">
                        {paragraphs.map((para, i) => (
                            <p key={i}>{para}</p>
                        ))}
                    </div>
                </div>
            </div>

            {/* Info panels */}
            <div className="grid md:grid-cols-2 gap-5 mb-6">
                {/* Symptoms */}
                {meta?.symptoms && meta.symptoms.length > 0 && (
                    <div className="bg-white rounded-2xl border-[1.5px] border-red-100 p-5">
                        <h3 className="font-['Playfair_Display'] font-bold text-[#1a2e14] text-base mb-3 flex items-center gap-2">
                            <span className="w-7 h-7 bg-red-50 rounded-lg flex items-center justify-center text-sm">🩺</span>
                            Common Symptoms
                        </h3>
                        <ul className="space-y-2">
                            {meta.symptoms.map(s => (
                                <li key={s} className="flex items-center gap-2 text-sm text-[#374151]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                                    {s}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Home remedies */}
                {meta?.home_remedies && meta.home_remedies.length > 0 && (
                    <div className="bg-white rounded-2xl border-[1.5px] border-emerald-100 p-5">
                        <h3 className="font-['Playfair_Display'] font-bold text-[#1a2e14] text-base mb-3 flex items-center gap-2">
                            <span className="w-7 h-7 bg-emerald-50 rounded-lg flex items-center justify-center text-sm">🌿</span>
                            Home Remedies
                        </h3>
                        <ul className="space-y-2">
                            {meta.home_remedies.map(r => (
                                <li key={r} className="flex items-center gap-2 text-sm text-[#374151]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                                    {r}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Prevention tips */}
                {meta?.prevention_tips && meta.prevention_tips.length > 0 && (
                    <div className="bg-white rounded-2xl border-[1.5px] border-sky-100 p-5">
                        <h3 className="font-['Playfair_Display'] font-bold text-[#1a2e14] text-base mb-3 flex items-center gap-2">
                            <span className="w-7 h-7 bg-sky-50 rounded-lg flex items-center justify-center text-sm">🛡️</span>
                            Prevention Tips
                        </h3>
                        <ul className="space-y-2">
                            {meta.prevention_tips.map(t => (
                                <li key={t} className="flex items-center gap-2 text-sm text-[#374151]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 flex-shrink-0" />
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* When to seek help */}
                {meta?.when_to_seek_help && meta.when_to_seek_help.length > 0 && (
                    <div className="bg-red-50 rounded-2xl border-[1.5px] border-red-200 p-5">
                        <h3 className="font-['Playfair_Display'] font-bold text-red-800 text-base mb-3 flex items-center gap-2">
                            <span className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-sm">⚠️</span>
                            When to Seek Help
                        </h3>
                        <ul className="space-y-2">
                            {meta.when_to_seek_help.map(w => (
                                <li key={w} className="flex items-start gap-2 text-sm text-red-700">
                                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                                    {w}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {/* CTA: Book consultation */}
            <div className="bg-[#347928] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4
                shadow-[0_8px_32px_rgba(52,121,40,0.28)]">
                <div className="flex-1">
                    <p className="font-['Playfair_Display'] font-bold text-white text-lg leading-tight">
                        Have more questions about your health?
                    </p>
                    <p className="text-white/70 text-sm mt-1">
                        Connect with a licensed Filipino healthcare professional today.
                    </p>
                </div>
                <Link href={route('patient.consultation')}
                    className="flex items-center gap-2 bg-[#FCCD2A] text-[#1a2e14] font-bold text-sm
                        px-5 py-3 rounded-xl hover:opacity-90 transition-opacity
                        shadow-[0_4px_16px_rgba(252,205,42,0.40)] no-underline flex-shrink-0">
                    <Stethoscope className="w-4 h-4" /> Consult a Doctor
                </Link>
            </div>

            {/* Disclaimer */}
            <p className="text-center text-[0.65rem] text-[#556b4a]/50 mt-6 leading-relaxed max-w-xl mx-auto">
                This article is for general informational purposes only and does not constitute medical advice. Always consult a qualified healthcare professional for diagnosis and treatment.
            </p>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page content  (used in both desktop & mobile)
// ─────────────────────────────────────────────────────────────────────────────

interface ContentProps {
    articles: HealthInfo[];
    selectedArticle: HealthInfo | null;
    setSelectedArticle: (a: HealthInfo | null) => void;
    contentLoading: boolean;
}

function HealthInfoContent({ articles, selectedArticle, setSelectedArticle, contentLoading }: ContentProps) {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState<CategoryFilter>('all');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    const filtered = useMemo(() => {
        return articles.filter(a => {
            const matchCat = category === 'all' || a.category === category;
            const q = search.toLowerCase();
            const matchSearch = !q || a.title.toLowerCase().includes(q)
                || a.content.toLowerCase().includes(q)
                || a.metadata?.tags?.some(t => t.toLowerCase().includes(q));
            return matchCat && matchSearch;
        });
    }, [articles, category, search]);

    const counts = useMemo(() => ({
        all: articles.length,
        illness: articles.filter(a => a.category === 'illness').length,
        prevention: articles.filter(a => a.category === 'prevention').length,
        remedy: articles.filter(a => a.category === 'remedy').length,
    }), [articles]);

    if (selectedArticle) {
        return (
            <ArticleDetail
                article={selectedArticle}
                onBack={() => setSelectedArticle(null)}
            />
        );
    }

    return (
        <div>
            {/* Page header */}
            <div className="mb-6">
                <SectionLabel>Health Library</SectionLabel>
                <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-2xl md:text-3xl leading-tight">
                    Health Information
                </h2>
                <p className="text-[#556b4a] text-sm mt-1">
                    Trusted, easy-to-understand health articles — written for Filipino communities.
                </p>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-4 gap-3 mb-6">
                {[
                    { label: 'Total', value: counts.all, icon: <BookMarked className="w-4 h-4" />, accent: true },
                    { label: 'Illness', value: counts.illness, icon: <span className="text-sm">🦠</span>, accent: false },
                    { label: 'Prevention', value: counts.prevention, icon: <span className="text-sm">🛡️</span>, accent: false },
                    { label: 'Remedy', value: counts.remedy, icon: <span className="text-sm">🌿</span>, accent: false },
                ].map(s => (
                    <div key={s.label} className={`rounded-2xl p-3 md:p-4 border-[1.5px] text-center
                        ${s.accent
                            ? 'bg-[#347928] border-[#347928] shadow-[0_4px_16px_rgba(52,121,40,0.22)]'
                            : 'bg-white border-[#347928]/10 shadow-[0_2px_8px_rgba(52,121,40,0.04)]'
                        }`}>
                        <div className={`flex justify-center mb-1 ${s.accent ? 'text-white' : 'text-[#347928]'}`}>{s.icon}</div>
                        <p className={`font-['Playfair_Display'] font-black text-xl leading-none ${s.accent ? 'text-white' : 'text-[#1a2e14]'}`}>{s.value}</p>
                        <p className={`text-[0.6rem] font-bold uppercase tracking-wide mt-0.5 ${s.accent ? 'text-white/65' : 'text-[#556b4a]'}`}>{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Search + filter toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#556b4a]" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search articles, symptoms, conditions…"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border-[1.5px] border-[#347928]/15
                            bg-white text-sm text-[#1a2e14] placeholder-[#556b4a]/50
                            focus:outline-none focus:border-[#347928]/40 focus:ring-2 focus:ring-[#347928]/10
                            shadow-[0_2px_8px_rgba(52,121,40,0.04)] transition-all"
                    />
                    {search && (
                        <button onClick={() => setSearch('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#556b4a] hover:text-[#1a2e14]">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* View mode toggle */}
                <div className="flex items-center bg-white border-[1.5px] border-[#347928]/12 rounded-xl p-1 gap-1
                    shadow-[0_2px_8px_rgba(52,121,40,0.04)] self-start sm:self-auto">
                    <button onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-[#347928] text-white shadow-sm' : 'text-[#556b4a] hover:text-[#347928]'}`}>
                        <Grid3X3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-[#347928] text-white shadow-sm' : 'text-[#556b4a] hover:text-[#347928]'}`}>
                        <List className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-2 mb-6">
                <button
                    onClick={() => setCategory('all')}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border-[1.5px] transition-all
                        ${category === 'all'
                            ? 'bg-[#347928] text-white border-[#347928] shadow-[0_4px_12px_rgba(52,121,40,0.22)]'
                            : 'bg-white text-[#556b4a] border-[#347928]/15 hover:border-[#C0EBA6]'
                        }`}>
                    <BookOpen className="w-3.5 h-3.5" /> All Articles
                    <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[0.55rem] font-black
                        ${category === 'all' ? 'bg-white/20 text-white' : 'bg-[#C0EBA6]/40 text-[#347928]'}`}>
                        {counts.all}
                    </span>
                </button>
                {(['illness', 'prevention', 'remedy'] as const).map(cat => {
                    const cfg = CAT_CONFIG[cat];
                    const active = category === cat;
                    return (
                        <button
                            key={cat}
                            onClick={() => setCategory(cat)}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border-[1.5px] transition-all
                                ${active
                                    ? `${cfg.activeBg} ${cfg.activeText} border-transparent shadow-[0_4px_12px_rgba(0,0,0,0.15)]`
                                    : `bg-white ${cfg.text} ${cfg.border} hover:${cfg.bg}`
                                }`}>
                            {cfg.icon} {cfg.label}
                            <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[0.55rem] font-black
                                ${active ? 'bg-white/25 text-white' : `${cfg.bg} ${cfg.text}`}`}>
                                {counts[cat]}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Results / articles */}
            {contentLoading ? (
                <SectionLoader />
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border-[1.5px] border-dashed border-[#347928]/20 p-10
                    flex flex-col items-center text-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[#C0EBA6]/40 flex items-center justify-center text-2xl">🔍</div>
                    <div>
                        <p className="font-bold text-sm text-[#1a2e14]">No articles found</p>
                        <p className="text-xs text-[#556b4a] mt-0.5">Try a different keyword or category filter</p>
                    </div>
                    <button onClick={() => { setSearch(''); setCategory('all'); }}
                        className="text-xs font-bold text-white bg-[#347928] px-4 py-2 rounded-xl
                            hover:bg-[#235119] transition-colors shadow-[0_4px_12px_rgba(52,121,40,0.22)]">
                        Clear filters
                    </button>
                </div>
            ) : (
                <>
                    <p className="text-xs text-[#556b4a] mb-4">
                        Showing <span className="font-bold text-[#347928]">{filtered.length}</span> article{filtered.length !== 1 ? 's' : ''}
                        {search && <> for "<span className="font-medium">{search}</span>"</>}
                    </p>

                    {viewMode === 'grid' ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filtered.map((article, i) => (
                                <ArticleCard
                                    key={article.id}
                                    article={article}
                                    index={i}
                                    onClick={() => setSelectedArticle(article)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {filtered.map((article, i) => (
                                <ArticleRow
                                    key={article.id}
                                    article={article}
                                    index={i}
                                    onClick={() => setSelectedArticle(article)}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Bottom CTA */}
            {!search && category === 'all' && filtered.length > 0 && (
                <div className="mt-8 bg-[#FFFBE6] border-[1.5px] border-[#FCCD2A]/60 rounded-2xl p-5 flex items-start gap-4">
                    <div className="w-10 h-10 bg-[#FCCD2A]/40 rounded-xl flex items-center justify-center flex-shrink-0 text-lg">💡</div>
                    <div>
                        <p className="font-bold text-sm text-[#1a2e14]">Not sure what your symptoms mean?</p>
                        <p className="text-xs text-[#556b4a] mt-0.5 mb-3">Use our free Symptom Checker for a quick preliminary assessment, or speak directly with a licensed doctor.</p>
                        <div className="flex flex-wrap gap-2">
                            <Link href={route('patient.symptom-checker')}
                                className="flex items-center gap-1.5 text-xs font-bold text-[#1a2e14] bg-[#FCCD2A]
                                    px-3.5 py-2 rounded-xl hover:opacity-90 transition-opacity no-underline
                                    shadow-[0_3px_10px_rgba(252,205,42,0.30)]">
                                <Activity className="w-3.5 h-3.5" /> Check Symptoms
                            </Link>
                            <Link href={route('patient.consultation')}
                                className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#347928]
                                    px-3.5 py-2 rounded-xl hover:bg-[#235119] transition-colors no-underline
                                    shadow-[0_3px_10px_rgba(52,121,40,0.22)]">
                                <MessageSquare className="w-3.5 h-3.5" /> Ask a Doctor
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function HealthInformation() {
    const { auth, healthInfos, notifications = 0 } = usePage<PageProps>().props;
    const user = auth?.user ?? {
        id: 1, first_name: 'Juan', last_name: 'Dela Cruz',
        email: 'juan@example.com', type: 'patient' as const, created_at: new Date().toISOString(),
    };

    // Use props data from Laravel or fallback to seeded articles
    const articles: HealthInfo[] = healthInfos?.length ? healthInfos : FALLBACK_ARTICLES;

    const [loading, setLoading] = useState(true);
    const [contentLoading, setContentLoading] = useState(false);
    const [selectedArticle, setSelectedArticle] = useState<HealthInfo | null>(null);

    const activeTab: TabId = 'health-info';

    // Initial page load
    useEffect(() => {
        const t = setTimeout(() => setLoading(false), 1200);
        return () => clearTimeout(t);
    }, []);

    // Simulate content transition when article is selected/deselected
    const handleSelectArticle = (article: HealthInfo | null) => {
        if (article) {
            setContentLoading(true);
            setTimeout(() => { setSelectedArticle(article); setContentLoading(false); }, 400);
        } else {
            setSelectedArticle(null);
        }
    };

    const sharedContentProps: ContentProps = {
        articles,
        selectedArticle,
        setSelectedArticle: handleSelectArticle,
        contentLoading,
    };

    if (loading) return <><style>{CSS}</style><LoadingScreen /></>;

    return (
        <>
            <Head title="Health Information – eAlaga" />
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
                            <span className="font-['Playfair_Display'] font-black text-[1.2rem] text-[#347928] tracking-tight">eAlaga</span>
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
                    {contentLoading ? (
                        <div className="flex flex-col items-center justify-center py-28 gap-5">
                            <div className="w-14 h-14 rounded-2xl bg-[#347928] flex items-center justify-center shadow-[0_6px_20px_rgba(52,121,40,0.28)]">
                                <BookOpen className="w-7 h-7 text-white" />
                            </div>
                            <div className="flex gap-1.5">
                                {[0, 1, 2].map(i => (
                                    <span key={i} className="w-2 h-2 rounded-full bg-[#347928]"
                                        style={{ animation: 'ealaga-dot 1.4s ease-in-out infinite', animationDelay: `${i * 0.18}s` }} />
                                ))}
                            </div>
                        </div>
                    ) : (
                        <HealthInfoContent {...sharedContentProps} />
                    )}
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
                        <span className="font-['Playfair_Display'] font-black text-[1.1rem] text-[#347928] tracking-tight">eAlaga</span>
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
                    {selectedArticle ? (
                        <div className="flex items-center gap-2">
                            <button onClick={() => setSelectedArticle(null)} className="text-[#347928]">
                                <ArrowLeft className="w-4 h-4" />
                            </button>
                            <h1 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-base leading-tight line-clamp-1">
                                {selectedArticle.title}
                            </h1>
                        </div>
                    ) : (
                        <h1 className="font-['Playfair_Display'] font-black text-[#1a2e14] text-lg">Health Information</h1>
                    )}
                </div>

                {/* Mobile scrollable main */}
                <main className="flex-1 px-4 pt-[108px] pb-[76px] overflow-y-auto">
                    {contentLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-5">
                            <div className="w-12 h-12 rounded-2xl bg-[#347928] flex items-center justify-center shadow-[0_6px_20px_rgba(52,121,40,0.28)]">
                                <BookOpen className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex gap-1.5">
                                {[0, 1, 2].map(i => (
                                    <span key={i} className="w-2 h-2 rounded-full bg-[#347928]"
                                        style={{ animation: 'ealaga-dot 1.4s ease-in-out infinite', animationDelay: `${i * 0.18}s` }} />
                                ))}
                            </div>
                        </div>
                    ) : (
                        <HealthInfoContent {...sharedContentProps} />
                    )}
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