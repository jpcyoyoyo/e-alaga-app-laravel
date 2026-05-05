import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, Stethoscope } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LoginForm {
    email: string;
    password: string;
    remember: boolean;
}

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Log In – eAlaga" />

            {/* ── Google Fonts ── */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');
                .font-playfair { font-family: 'Playfair Display', serif; }
                body { font-family: 'DM Sans', sans-serif; }
            `}</style>

            <div className="min-h-screen bg-[#FFFBE6] flex">

                {/* ── Left panel (decorative) – hidden on mobile ── */}
                <div className="hidden lg:flex lg:w-[52%] bg-[#347928] relative overflow-hidden flex-col justify-between p-12">
                    {/* Radial glows */}
                    <div className="absolute inset-0 pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(192,235,166,0.18) 0%, transparent 55%), radial-gradient(circle at 15% 80%, rgba(252,205,42,0.10) 0%, transparent 45%)' }} />
                    {/* Dot grid */}
                    <div className="absolute bottom-16 right-12 w-48 h-48 rounded-full opacity-30 pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.35) 1.5px, transparent 1.5px)', backgroundSize: '18px 18px' }} />

                    {/* Logo */}
                    <a href="/" className="flex items-center gap-3 no-underline z-10">
                        <div className="w-11 h-11 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                            <Stethoscope className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex flex-col leading-tight">
                            <span className="font-playfair font-black text-2xl text-white tracking-tight">eAlaga</span>
                            <span className="text-[0.58rem] text-white/50 font-medium tracking-[0.06em] uppercase">Affordable Healthcare Anytime, Anywhere</span>
                        </div>
                    </a>

                    {/* Hero copy */}
                    <div className="relative z-10 space-y-8">
                        <div className="inline-flex items-center gap-2 bg-[#FCCD2A] text-[#1a2e14] px-4 py-1.5 rounded-full text-[0.72rem] font-bold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 bg-[#1a2e14] rounded-full" />
                            Philippines' Trusted Healthcare Platform
                        </div>

                        <h1 className="font-playfair font-black text-white leading-[1.1]" style={{ fontSize: 'clamp(2rem,3.5vw,3.2rem)' }}>
                            Your Health,<br />
                            <em className="not-italic text-[#C0EBA6]">One Tap Away.</em>
                        </h1>

                        <p className="text-white/65 leading-relaxed max-w-sm text-[0.97rem]">
                            Connect with licensed Filipino doctors anytime, anywhere. No long commutes. No expensive fees. Real medical care — right on your phone.
                        </p>

                        {/* Stat pills */}
                        <div className="flex flex-wrap gap-3">
                            {[
                                { num: '₱0', label: 'Registration Fee' },
                                { num: '24/7', label: 'Access' },
                                { num: '100%', label: 'Licensed Doctors' },
                            ].map((s) => (
                                <div key={s.label} className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-4 py-2.5 backdrop-blur-sm">
                                    <span className="font-playfair font-black text-[#FCCD2A] text-lg leading-none">{s.num}</span>
                                    <span className="text-white/70 text-xs font-medium">{s.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Mock chat card */}
                    <div className="relative z-10 bg-white/10 border border-white/15 backdrop-blur-sm rounded-2xl p-5 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#C0EBA6] to-[#347928] flex items-center justify-center text-lg">👨‍⚕️</div>
                            <div>
                                <p className="text-white text-sm font-bold">Dr. Maria Santos</p>
                                <p className="text-white/50 text-xs">General Physician</p>
                            </div>
                            <span className="ml-auto flex items-center gap-1.5 bg-[#C0EBA6]/20 text-[#C0EBA6] text-[0.65rem] font-semibold px-2.5 py-1 rounded-full">
                                <span className="w-1.5 h-1.5 bg-[#C0EBA6] rounded-full animate-pulse" />
                                Online
                            </span>
                        </div>
                        <p className="text-white/75 text-xs leading-relaxed border-t border-white/10 pt-3">
                            "Good morning! Ready to help you feel better today. Describe your symptoms and I'll guide you right away. 🩺"
                        </p>
                    </div>
                </div>

                {/* ── Right panel (form) ── */}
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 sm:px-12">

                    {/* Mobile logo */}
                    <a href="/" className="flex lg:hidden items-center gap-2.5 no-underline mb-10">
                        <div className="w-10 h-10 bg-[#347928] rounded-xl flex items-center justify-center shadow-[0_4px_14px_rgba(52,121,40,0.25)]">
                            <Stethoscope className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex flex-col leading-tight">
                            <span className="font-playfair font-black text-[1.35rem] text-[#347928] tracking-tight">eAlaga</span>
                            <span className="text-[0.55rem] text-[#556b4a] font-medium tracking-[0.05em] uppercase">Affordable Healthcare Anytime, Anywhere</span>
                        </div>
                    </a>

                    <div className="w-full max-w-[420px]">

                        {/* Heading */}
                        <div className="mb-8">
                            <div className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-widest text-[#347928] mb-3">
                                <span className="w-5 h-0.5 bg-[#FCCD2A] rounded" />
                                Welcome Back
                            </div>
                            <h2 className="font-playfair font-black text-[#1a2e14] leading-tight mb-2" style={{ fontSize: 'clamp(1.6rem,3vw,2.1rem)' }}>
                                Log in to your account
                            </h2>
                            <p className="text-[#556b4a] text-sm leading-relaxed">
                                Enter your email and password to access your healthcare dashboard.
                            </p>
                        </div>

                        {/* Status banner */}
                        {status && (
                            <div className="mb-6 p-4 bg-[#C0EBA6]/30 border border-[#347928]/25 rounded-xl text-center">
                                <p className="text-sm font-semibold text-[#235119]">{status}</p>
                            </div>
                        )}

                        <form onSubmit={submit} className="flex flex-col gap-5">

                            {/* Email */}
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="email" className="text-xs font-bold text-[#1a2e14] uppercase tracking-wide">
                                    Email Address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    disabled={processing}
                                    placeholder="your@email.com"
                                    className="px-4 py-3 border border-[#347928]/20 rounded-xl bg-white/70 focus:bg-white focus:ring-2 focus:ring-[#347928]/40 focus:border-[#347928] transition-all duration-200 placeholder-[#556b4a]/35 text-sm text-[#1a2e14]"
                                />
                                <InputError message={errors.email} />
                            </div>

                            {/* Password */}
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-xs font-bold text-[#1a2e14] uppercase tracking-wide">
                                        Password
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={route('password.request')}
                                            className="text-xs text-[#347928] hover:text-[#235119] font-semibold transition-colors"
                                            tabIndex={5}
                                        >
                                            Forgot password?
                                        </TextLink>
                                    )}
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    disabled={processing}
                                    placeholder="••••••••"
                                    className="px-4 py-3 border border-[#347928]/20 rounded-xl bg-white/70 focus:bg-white focus:ring-2 focus:ring-[#347928]/40 focus:border-[#347928] transition-all duration-200 placeholder-[#556b4a]/35 text-sm text-[#1a2e14]"
                                />
                                <InputError message={errors.password} />
                            </div>

                            {/* Remember me */}
                            <div className="flex items-center gap-3 py-0.5">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', !!checked)}
                                    tabIndex={3}
                                    className="w-4 h-4 border-[#347928]/30 rounded data-[state=checked]:bg-[#347928] data-[state=checked]:border-[#347928]"
                                />
                                <Label htmlFor="remember" className="text-sm text-[#556b4a] cursor-pointer font-medium select-none">
                                    Remember me for 30 days
                                </Label>
                            </div>

                            {/* Submit */}
                            <Button
                                type="submit"
                                tabIndex={4}
                                disabled={processing}
                                className="w-full bg-[#347928] hover:bg-[#235119] text-white font-bold py-3 rounded-xl text-sm transition-all duration-200 shadow-[0_6px_20px_rgba(52,121,40,0.28)] hover:shadow-[0_10px_28px_rgba(52,121,40,0.38)] hover:-translate-y-px active:scale-[0.98] mt-1"
                            >
                                {processing ? (
                                    <><LoaderCircle className="h-4 w-4 animate-spin mr-2" />Logging in…</>
                                ) : (
                                    'Log In'
                                )}
                            </Button>
                        </form>

                        {/* Divider */}
                        <div className="flex items-center gap-3 my-6">
                            <div className="flex-1 h-px bg-[#347928]/10" />
                            <span className="text-xs text-[#556b4a]/60 font-medium">or</span>
                            <div className="flex-1 h-px bg-[#347928]/10" />
                        </div>

                        {/* Register link */}
                        <div className="text-center">
                            <p className="text-[#556b4a] text-sm font-medium">
                                Don't have an account?{' '}
                                <TextLink
                                    href={route('register')}
                                    className="text-[#347928] hover:text-[#235119] font-bold transition-colors"
                                    tabIndex={6}
                                >
                                    Create one now →
                                </TextLink>
                            </p>
                        </div>

                        {/* Trust badges */}
                        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                            {['✓ No registration fee', '✓ Licensed doctors', '✓ Available 24/7'].map((t) => (
                                <span key={t} className="text-[0.7rem] text-[#556b4a]/70 font-medium">{t}</span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}