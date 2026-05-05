import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, Stethoscope } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RegisterForm {
    first_name: string;
    last_name: string;
    middle_name: string;
    email: string;
    phone: string;
    password: string;
    password_confirmation: string;
}

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        first_name: '',
        last_name: '',
        middle_name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    /** Shared input className */
    const inputCls =
        'px-4 py-2.5 border border-[#347928]/20 rounded-xl bg-white/70 focus:bg-white focus:ring-2 focus:ring-[#347928]/40 focus:border-[#347928] transition-all duration-200 placeholder-[#556b4a]/35 text-sm text-[#1a2e14]';

    /** Shared label className */
    const labelCls = 'text-xs font-bold text-[#1a2e14] uppercase tracking-wide';

    return (
        <>
            <Head title="Create Account – eAlaga" />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');
                .font-playfair { font-family: 'Playfair Display', serif; }
                body { font-family: 'DM Sans', sans-serif; }
            `}</style>

            <div className="min-h-screen bg-[#FFFBE6] flex">

                {/* ── Left decorative panel ── */}
                <div className="hidden lg:flex lg:w-[44%] bg-[#347928] relative overflow-hidden flex-col justify-between p-12 flex-shrink-0">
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
                    <div className="relative z-10 space-y-7">
                        <div className="inline-flex items-center gap-2 bg-[#FCCD2A] text-[#1a2e14] px-4 py-1.5 rounded-full text-[0.72rem] font-bold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 bg-[#1a2e14] rounded-full" />
                            🌿 Free to Start
                        </div>

                        <h1 className="font-playfair font-black text-white leading-[1.1]" style={{ fontSize: 'clamp(1.9rem,3vw,2.9rem)' }}>
                            Join Thousands of<br />
                            <em className="not-italic text-[#C0EBA6]">Healthy Filipinos.</em>
                        </h1>

                        <p className="text-white/65 leading-relaxed max-w-xs text-[0.95rem]">
                            Create your free account and get instant access to licensed doctors, symptom checking, and trusted health information — without the high cost.
                        </p>

                        {/* Feature list */}
                        <div className="flex flex-col gap-3">
                            {[
                                { icon: '💬', text: 'Chat or video with licensed doctors' },
                                { icon: '🔍', text: 'AI-powered symptom checker' },
                                { icon: '📋', text: 'Digital prescriptions delivered' },
                                { icon: '🛡️', text: 'Save up to 80% vs clinic visits' },
                            ].map((f) => (
                                <div key={f.text} className="flex items-center gap-3 bg-white/08 border border-white/10 rounded-xl px-4 py-3"
                                    style={{ background: 'rgba(255,255,255,0.08)' }}>
                                    <span className="text-lg">{f.icon}</span>
                                    <span className="text-white/80 text-sm">{f.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bottom note */}
                    <p className="relative z-10 text-white/40 text-xs">
                        ✓ No registration fee &nbsp;·&nbsp; ✓ No hidden charges
                    </p>
                </div>

                {/* ── Right form panel ── */}
                <div className="flex-1 flex flex-col items-center justify-start px-6 py-10 sm:px-12 overflow-y-auto">

                    {/* Mobile logo */}
                    <a href="/" className="flex lg:hidden items-center gap-2.5 no-underline mb-8 self-start">
                        <div className="w-10 h-10 bg-[#347928] rounded-xl flex items-center justify-center shadow-[0_4px_14px_rgba(52,121,40,0.25)]">
                            <Stethoscope className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex flex-col leading-tight">
                            <span className="font-playfair font-black text-[1.35rem] text-[#347928] tracking-tight">eAlaga</span>
                            <span className="text-[0.55rem] text-[#556b4a] font-medium tracking-[0.05em] uppercase">Affordable Healthcare Anytime, Anywhere</span>
                        </div>
                    </a>

                    <div className="w-full max-w-[460px]">

                        {/* Heading */}
                        <div className="mb-7">
                            <div className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-widest text-[#347928] mb-3">
                                <span className="w-5 h-0.5 bg-[#FCCD2A] rounded" />
                                Get Started — It's Free
                            </div>
                            <h2 className="font-playfair font-black text-[#1a2e14] leading-tight mb-2" style={{ fontSize: 'clamp(1.5rem,3vw,2rem)' }}>
                                Create your account
                            </h2>
                            <p className="text-[#556b4a] text-sm leading-relaxed">
                                Join thousands of Filipinos accessing quality healthcare at affordable rates.
                            </p>
                        </div>

                        <form onSubmit={submit} className="flex flex-col gap-4">

                            {/* Name row */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="first_name" className={labelCls}>First Name *</Label>
                                    <Input
                                        id="first_name"
                                        type="text"
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="given-name"
                                        value={data.first_name}
                                        onChange={(e) => setData('first_name', e.target.value)}
                                        disabled={processing}
                                        placeholder="Maria"
                                        className={inputCls}
                                    />
                                    <InputError message={errors.first_name} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="last_name" className={labelCls}>Last Name *</Label>
                                    <Input
                                        id="last_name"
                                        type="text"
                                        required
                                        tabIndex={2}
                                        autoComplete="family-name"
                                        value={data.last_name}
                                        onChange={(e) => setData('last_name', e.target.value)}
                                        disabled={processing}
                                        placeholder="Santos"
                                        className={inputCls}
                                    />
                                    <InputError message={errors.last_name} />
                                </div>
                            </div>

                            {/* Middle name */}
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="middle_name" className={labelCls}>
                                    Middle Name <span className="normal-case font-normal text-[#556b4a]/60">(optional)</span>
                                </Label>
                                <Input
                                    id="middle_name"
                                    type="text"
                                    tabIndex={3}
                                    autoComplete="additional-name"
                                    value={data.middle_name}
                                    onChange={(e) => setData('middle_name', e.target.value)}
                                    disabled={processing}
                                    placeholder="Cruz"
                                    className={inputCls}
                                />
                                <InputError message={errors.middle_name} />
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-[#347928]/08 -mx-1" />

                            {/* Email */}
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="email" className={labelCls}>Email Address *</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    tabIndex={4}
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    disabled={processing}
                                    placeholder="your@email.com"
                                    className={inputCls}
                                />
                                <InputError message={errors.email} />
                            </div>

                            {/* Phone */}
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="phone" className={labelCls}>Phone Number *</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    required
                                    tabIndex={5}
                                    autoComplete="tel"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    disabled={processing}
                                    placeholder="+63 9XX XXX XXXX"
                                    className={inputCls}
                                />
                                <InputError message={errors.phone} />
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-[#347928]/08 -mx-1" />

                            {/* Password */}
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="password" className={labelCls}>Password *</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    tabIndex={6}
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    disabled={processing}
                                    placeholder="••••••••"
                                    className={inputCls}
                                />
                                <InputError message={errors.password} />
                            </div>

                            {/* Confirm password */}
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="password_confirmation" className={labelCls}>Confirm Password *</Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    required
                                    tabIndex={7}
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    disabled={processing}
                                    placeholder="••••••••"
                                    className={inputCls}
                                />
                                <InputError message={errors.password_confirmation} />
                            </div>

                            {/* Terms micro-copy */}
                            <p className="text-[0.72rem] text-[#556b4a]/70 leading-relaxed">
                                By creating an account you agree to our{' '}
                                <a href="/terms" className="text-[#347928] font-semibold hover:underline">Terms of Service</a>
                                {' '}and{' '}
                                <a href="/privacy" className="text-[#347928] font-semibold hover:underline">Privacy Policy</a>.
                            </p>

                            {/* Submit */}
                            <Button
                                type="submit"
                                tabIndex={8}
                                disabled={processing}
                                className="w-full bg-[#347928] hover:bg-[#235119] text-white font-bold py-3 rounded-xl text-sm transition-all duration-200 shadow-[0_6px_20px_rgba(52,121,40,0.28)] hover:shadow-[0_10px_28px_rgba(52,121,40,0.38)] hover:-translate-y-px active:scale-[0.98] mt-1"
                            >
                                {processing ? (
                                    <><LoaderCircle className="h-4 w-4 animate-spin mr-2" />Creating account…</>
                                ) : (
                                    'Create my account — it\'s free'
                                )}
                            </Button>
                        </form>

                        {/* Login link */}
                        <div className="text-center mt-6">
                            <p className="text-[#556b4a] text-sm font-medium">
                                Already have an account?{' '}
                                <TextLink
                                    href={route('login')}
                                    className="text-[#347928] hover:text-[#235119] font-bold transition-colors"
                                    tabIndex={9}
                                >
                                    Log in here →
                                </TextLink>
                            </p>
                        </div>

                        {/* Trust badges */}
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                            {['✓ No registration fee', '✓ Licensed doctors', '✓ Available 24/7', '✓ Mobile-friendly'].map((t) => (
                                <span key={t} className="text-[0.68rem] text-[#556b4a]/65 font-medium">{t}</span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}