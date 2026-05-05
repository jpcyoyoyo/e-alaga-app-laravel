import { useState, useEffect, useRef } from "react";
import { Link, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { ArrowRight } from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────────────

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

// ── Scroll-reveal hook ───────────────────────────────────────────────────────

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return { ref, visible };
}

// ── Reveal wrapper ───────────────────────────────────────────────────────────

function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  const { ref, visible } = useReveal();
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      } ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

// ── Section label ────────────────────────────────────────────────────────────

function SectionLabel({
  children,
  light = false,
  center = false,
}: {
  children: React.ReactNode;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-3 ${
        light ? "text-[#C0EBA6]" : "text-[#347928]"
      } ${center ? "justify-center" : ""}`}
    >
      <span className="w-5 h-0.5 rounded bg-[#FCCD2A]" />
      {children}
    </div>
  );
}

// ── Navbar ───────────────────────────────────────────────────────────────────

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navLinks = [
    { href: "#hero", label: "Home" },
    { href: "#services", label: "Services" },
    { href: "#about", label: "About" },
    { href: "#survey", label: "Survey" },
    { href: "#problems", label: "Mission" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-[5%] py-3.5 bg-[#FFFBE6]/95 backdrop-blur-md border-b border-[#347928]/10 transition-shadow duration-300 gap-3 ${
          scrolled ? "shadow-[0_4px_32px_rgba(52,121,40,0.10)]" : ""
        }`}
      >
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 no-underline flex-shrink-0">
          <div className="w-10 h-10 bg-[#347928] rounded-xl flex items-center justify-center text-xl shadow-[0_4px_14px_rgba(52,121,40,0.25)]">
            🩺
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-['Playfair_Display'] font-black text-[1.35rem] text-[#347928] tracking-tight">
              eAlaga
            </span>
            <span className="text-[0.58rem] text-[#556b4a] font-medium tracking-[0.04em] uppercase">
              Affordable Healthcare Anytime, Anywhere
            </span>
          </div>
        </a>

        {/* Desktop nav links */}
        <ul className="hidden md:flex gap-6 list-none m-0 p-0">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-[#556b4a] font-medium text-sm no-underline relative group hover:text-[#347928] transition-colors duration-200"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#FCCD2A] rounded scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop actions */}
        <div className="hidden md:flex gap-2 flex-shrink-0">
          <Link href="/login" className="px-4 py-2 rounded-lg border-[1.5px] border-[#347928] bg-transparent text-[#347928] font-semibold text-sm hover:bg-[#347928] hover:text-white transition-all duration-200 no-underline">
            Log In
          </Link>
          <Link href="/register" className="px-4 py-2 rounded-lg bg-[#FCCD2A] text-[#1a2e14] font-bold text-sm shadow-[0_2px_10px_rgba(252,205,42,0.4)] hover:-translate-y-px hover:shadow-[0_5px_18px_rgba(252,205,42,0.5)] transition-all duration-200 no-underline">
            Sign Up Free
          </Link>
        </div>

        {/* Hamburger */}
        <button
          className="md:hidden flex flex-col gap-[5px] p-1 bg-transparent border-none cursor-pointer"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span className={`block w-6 h-[2.5px] bg-[#347928] rounded transition-transform duration-300 ${menuOpen ? "translate-y-[7.5px] rotate-45" : ""}`} />
          <span className={`block w-6 h-[2.5px] bg-[#347928] rounded transition-opacity duration-300 ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block w-6 h-[2.5px] bg-[#347928] rounded transition-transform duration-300 ${menuOpen ? "-translate-y-[7.5px] -rotate-45" : ""}`} />
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden fixed top-[69px] left-0 right-0 z-40 bg-[#FFFBE6]/98 backdrop-blur-md border-b border-[#347928]/10 px-[5%] pb-6 pt-4 flex flex-col">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block py-3.5 text-[#1a2e14] font-medium text-base no-underline border-b border-[#347928]/10 hover:text-[#347928] transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="flex gap-2.5 mt-4">
            <Link href="/login" className="flex-1 py-2 rounded-lg border-[1.5px] border-[#347928] text-[#347928] font-semibold text-sm hover:bg-[#347928] hover:text-white transition-all text-center no-underline">
              Log In
            </Link>
            <Link href="/register" className="flex-1 py-2 rounded-lg bg-[#FCCD2A] text-[#1a2e14] font-bold text-sm text-center no-underline">
              Sign Up Free
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section
      id="hero"
      className="min-h-screen grid grid-cols-1 md:grid-cols-2 items-center pt-28 pb-20 px-[5%] relative overflow-hidden gap-12"
    >
      <div className="absolute top-0 right-0 w-[55%] h-full pointer-events-none z-0"
        style={{ background: "radial-gradient(ellipse 80% 80% at 70% 50%, rgba(192,235,166,0.55) 0%, rgba(255,251,230,0) 70%)" }} />
      <div className="hidden md:block absolute bottom-20 left-[4%] w-40 h-40 rounded-full pointer-events-none z-0"
        style={{ backgroundImage: "radial-gradient(circle, rgba(52,121,40,0.18) 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }} />

      {/* Content */}
      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 bg-[#C0EBA6] text-[#235119] px-4 py-1.5 rounded-full text-[0.76rem] font-semibold uppercase tracking-wider mb-5"
          style={{ animation: "fadeUp 0.7s ease both" }}>
          <span className="w-[7px] h-[7px] bg-[#347928] rounded-full" />
          Philippines' Low-Cost Healthcare Platform
        </div>

        <h1 className="font-['Playfair_Display'] font-black leading-[1.1] text-[#1a2e14] mb-4"
          style={{ fontSize: "clamp(2rem,4vw,3.7rem)", animation: "fadeUp 0.7s 0.1s ease both" }}>
          Quality Healthcare
          <br />
          <em className="not-italic text-[#347928] relative inline-block">
            Anytime
            <span className="absolute bottom-0.5 left-0 right-0 h-1.5 bg-[#FCCD2A] opacity-50 -z-10 rounded" />
          </em>
          ,{" "}
          <span className="inline-block bg-[#FCCD2A] px-2.5 rounded-md ml-1">Anywhere</span>
        </h1>

        <p className="text-[#556b4a] leading-relaxed max-w-[500px] mb-7"
          style={{ animation: "fadeUp 0.7s 0.2s ease both" }}>
          eAlaga connects you to licensed healthcare professionals through chat or video call — no long commutes, no expensive fees. Accessible medical care for every Filipino, wherever you are.
        </p>

        <div className="flex flex-wrap gap-3 mb-9" style={{ animation: "fadeUp 0.7s 0.3s ease both" }}>
          <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#347928] text-white font-semibold text-sm no-underline shadow-[0_6px_24px_rgba(52,121,40,0.30)] hover:bg-[#235119] hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(52,121,40,0.4)] transition-all">
            💬 Consult a Doctor
          </Link>
          <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FCCD2A] text-[#1a2e14] font-semibold text-sm no-underline shadow-[0_6px_20px_rgba(252,205,42,0.35)] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(252,205,42,0.5)] transition-all">
            🔍 Check Symptoms
          </Link>
          <Link href="/register" className="hidden sm:inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-transparent text-[#347928] font-semibold text-sm no-underline border-[1.5px] border-[#347928]/30 hover:bg-[#347928]/5 hover:border-[#347928] transition-all">
            📖 Health Info
          </Link>
        </div>

        <div className="flex flex-wrap gap-5" style={{ animation: "fadeUp 0.7s 0.4s ease both" }}>
          {[
            { num: "₱0", label: "Registration Fee" },
            { num: "24/7", label: "Available Access" },
            { num: "100%", label: "Licensed Doctors" },
          ].map((stat, i) => (
            <div key={stat.label} className="flex items-center gap-5">
              <div className="flex flex-col">
                <span className="font-['Playfair_Display'] font-black text-2xl text-[#347928] leading-none">{stat.num}</span>
                <span className="text-[0.72rem] text-[#556b4a] font-medium mt-1">{stat.label}</span>
              </div>
              {i < 2 && <div className="w-px h-8 bg-[#347928]/15" />}
            </div>
          ))}
        </div>
      </div>

      {/* Visual card */}
      <div className="relative z-10" style={{ animation: "fadeUp 0.8s 0.2s ease both" }}>
        <div className="bg-white rounded-[22px] p-6 shadow-[0_20px_60px_rgba(52,121,40,0.14),0_4px_16px_rgba(0,0,0,0.06)] relative">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full flex items-center justify-center text-xl"
                style={{ background: "linear-gradient(135deg, #C0EBA6, #347928)" }}>
                👨‍⚕️
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#1a2e14]">Dr. Maria Santos</h4>
                <p className="text-[0.74rem] text-[#556b4a]">General Physician · 8 yrs exp.</p>
              </div>
            </div>
            <span className="flex items-center gap-1.5 bg-[#e8f5e3] text-[#2d7a20] text-[0.7rem] font-semibold px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 bg-[#2d7a20] rounded-full animate-pulse" />
              Online
            </span>
          </div>

          <div className="flex flex-col gap-2.5 mb-4">
            <div className="bg-[#C0EBA6] text-[#1a2e14] px-3.5 py-2.5 rounded-xl rounded-bl-sm text-[0.81rem] leading-relaxed max-w-[88%] self-start">
              Good morning! How are you feeling today? Please describe your symptoms. 🩺
            </div>
            <div className="bg-[#347928] text-white px-3.5 py-2.5 rounded-xl rounded-br-sm text-[0.81rem] leading-relaxed max-w-[88%] self-end">
              I've had a fever and headache since yesterday. Not sure if I should go to the hospital.
            </div>
            <div className="bg-[#C0EBA6] text-[#1a2e14] px-3.5 py-2.5 rounded-xl rounded-bl-sm text-[0.81rem] leading-relaxed max-w-[88%] self-start">
              Thank you for reaching out early. Let's assess your condition together and determine the best next steps.
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-[#FFFBE6] rounded-xl px-3.5 py-2.5">
            <span className="flex-1 text-[0.78rem] text-gray-400">Type your message...</span>
            <div className="w-7 h-7 rounded-lg bg-[#347928] text-white flex items-center justify-center text-sm">➤</div>
          </div>
        </div>

        {/* Float cards */}
        <div className="hidden md:flex absolute -top-5 -right-4 bg-white rounded-2xl px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.1)] items-center gap-2.5"
          style={{ animation: "float 3s ease-in-out infinite" }}>
          <span className="text-2xl">💊</span>
          <div className="flex flex-col">
            <span className="text-[0.76rem] font-bold text-[#1a2e14]">Prescription Ready</span>
            <span className="text-[0.66rem] text-[#556b4a]">Digital prescription in minutes</span>
          </div>
        </div>
        <div className="hidden md:flex absolute -bottom-4 -left-4 bg-white rounded-2xl px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.1)] items-center gap-2.5"
          style={{ animation: "float 3.5s 0.5s ease-in-out infinite" }}>
          <span className="text-2xl">🛡️</span>
          <div className="flex flex-col">
            <span className="text-[0.76rem] font-bold text-[#1a2e14]">Low-Cost Consult</span>
            <span className="text-[0.66rem] text-[#556b4a]">Save up to 80% vs. clinic visits</span>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Services ─────────────────────────────────────────────────────────────────

const services = [
  { icon: "💬", bg: "bg-[#347928]/10", title: "Online Doctor Consultation", desc: "Chat or video call with licensed Filipino doctors from the comfort of your home. Get professional medical advice, diagnosis, and prescriptions without leaving your community." },
  { icon: "🔍", bg: "bg-[#FCCD2A]/20", title: "Symptom Checker", desc: "Describe your symptoms and receive an AI-assisted initial assessment. Know when to seek urgent care versus when to monitor your condition at home — with clear, simple guidance." },
  { icon: "📚", bg: "bg-[#C0EBA6]/50", title: "Health Information Hub", desc: "Access a library of reliable, verified health information in Filipino and English. From common illnesses to preventive care — knowledge that empowers better health decisions." },
  { icon: "📋", bg: "bg-[#347928]/10", title: "Digital Prescriptions", desc: "Receive digital prescriptions directly from your consulting doctor. Present them at any registered pharmacy or have medicines delivered to your doorstep." },
  { icon: "🛡️", bg: "bg-[#FCCD2A]/20", title: "Preventive Care Guidance", desc: "Receive personalized preventive care plans and reminders for vaccinations, regular check-ups, and healthy lifestyle practices tailored to your age and health profile." },
  { icon: "📞", bg: "bg-[#C0EBA6]/50", title: "24/7 Health Helpline", desc: "Round-the-clock access to health support. Whether it's a medical emergency question or advice on managing chronic conditions — help is always available when you need it." },
];

function Services() {
  return (
    <section id="services" className="py-20 px-[5%]">
      <Reveal>
        <SectionLabel>What We Offer</SectionLabel>
        <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] mb-3 leading-tight"
          style={{ fontSize: "clamp(1.7rem,3vw,2.7rem)" }}>
          Healthcare Services<br />Designed for Everyone
        </h2>
        <p className="text-[#556b4a] leading-relaxed max-w-[580px]">
          From online consultations to preventive care guidance — eAlaga provides the tools you need to take control of your health without the burden of high costs.
        </p>
      </Reveal>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
        {services.map((s, i) => (
          <Reveal key={s.title} delay={i * 75}>
            <div className="group bg-white rounded-[18px] p-7 border-[1.5px] border-transparent hover:border-[#C0EBA6] hover:-translate-y-1 hover:shadow-[0_16px_48px_rgba(52,121,40,0.12)] transition-all duration-300 cursor-pointer h-full flex flex-col">
              <div className={`w-[54px] h-[54px] ${s.bg} rounded-2xl flex items-center justify-center text-2xl mb-5`}>
                {s.icon}
              </div>
              <h3 className="font-['DM_Serif_Display'] text-[1.08rem] text-[#1a2e14] mb-2.5">{s.title}</h3>
              <p className="text-sm text-[#556b4a] leading-relaxed flex-1">{s.desc}</p>
              <div className="inline-flex items-center gap-1.5 text-[#347928] font-semibold text-[0.8rem] mt-4 group-hover:gap-2.5 transition-all duration-200">
                Learn more →
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ── About ─────────────────────────────────────────────────────────────────────

const aboutCards = [
  { icon: "🎯", title: "Our Mission", desc: "To connect users to healthcare professionals and provide reliable health information through an easy-to-use, mobile-friendly platform — improving early diagnosis and increasing health awareness." },
  { icon: "👁️", title: "Our Vision", desc: "A Philippines where every individual — regardless of income or location — has access to quality healthcare services through the power of smartphones and internet connectivity." },
  { icon: "💡", title: "Our Approach", desc: "By leveraging mobile technology, we eliminate barriers like long travel distances and high consultation fees, making medical advice accessible with just a few taps on your phone." },
  { icon: "🤝", title: "Our Promise", desc: "Every consultation is handled by licensed healthcare professionals. We are committed to safe, reliable, and affordable care — not just information, but real medical support." },
];

function About() {
  return (
    <section id="about" className="py-20 px-[5%] bg-[#347928] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle at 80% 20%, rgba(192,235,166,0.12) 0%, transparent 50%), radial-gradient(circle at 20% 80%, rgba(252,205,42,0.08) 0%, transparent 40%)" }} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center relative z-10">
        <Reveal>
          <SectionLabel light>About eAlaga</SectionLabel>
          <h2 className="font-['Playfair_Display'] font-black text-white mb-3 leading-tight"
            style={{ fontSize: "clamp(1.7rem,3vw,2.7rem)" }}>
            Bridging the Gap Between Patients &amp; Healthcare
          </h2>
          <p className="text-white/70 leading-relaxed">
            eAlaga is a low-cost healthcare platform designed to provide accessible medical services for individuals in rural and low-income communities across the Philippines.
          </p>
          <blockquote className="font-['Playfair_Display'] text-[1.15rem] italic text-[#C0EBA6] border-l-[3px] border-[#FCCD2A] pl-5 mt-7 leading-relaxed">
            "Making healthcare more affordable, accessible, and convenient — anytime, anywhere, for every Filipino."
          </blockquote>
        </Reveal>
        <Reveal delay={150}>
          <div className="flex flex-col gap-3.5">
            {aboutCards.map((card) => (
              <div key={card.title}
                className="flex items-start gap-3.5 border border-white/10 rounded-2xl p-5 hover:translate-x-1 transition-all duration-300"
                style={{ background: "rgba(255,255,255,0.07)", backdropFilter: "blur(10px)" }}>
                <span className="text-2xl flex-shrink-0 mt-0.5">{card.icon}</span>
                <div>
                  <h4 className="text-white font-semibold text-[0.92rem] mb-1">{card.title}</h4>
                  <p className="text-white/65 text-[0.82rem] leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ── Survey / Donut ────────────────────────────────────────────────────────────

function Survey() {
  const sectionRef = useRef<HTMLElement>(null);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animated) {
          setAnimated(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [animated]);

  const CIRC = 377;
  const greenOffset = animated ? CIRC * 0.25 : CIRC;

  return (
    <section ref={sectionRef} id="survey" className="py-20 px-[5%] bg-white">
      <div className="max-w-[1000px] mx-auto">
        <Reveal>
          <div className="text-center mb-12">
            <SectionLabel center>Problem Interview &amp; Survey</SectionLabel>
            <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] leading-tight mb-3"
              style={{ fontSize: "clamp(1.7rem,3vw,2.7rem)" }}>
              What Filipinos Say About<br />Healthcare Access
            </h2>
            <p className="text-[#556b4a] leading-relaxed max-w-[580px] mx-auto">
              eAlaga conducted a validated problem interview with 100 real users to understand the depth of the healthcare access gap — and the urgent need for a better, more affordable solution.
            </p>
            <div className="flex justify-center mt-5">
              <div className="inline-flex flex-wrap items-center gap-4 bg-[#FFFBE6] rounded-xl px-5 py-3.5 border-[1.5px] border-[#347928]/10 text-sm text-[#556b4a] justify-center">
                <span>🩺 <strong className="text-[#347928]">eAlaga</strong></span>
                <span className="hidden sm:block w-px h-4 bg-[#347928]/15" />
                <span>👥 <strong className="text-[#347928]">100</strong> Respondents</span>
                <span className="hidden sm:block w-px h-4 bg-[#347928]/15" />
                <span className="hidden sm:block">🌐 Online Interview</span>
                <span className="hidden sm:block w-px h-4 bg-[#347928]/15" />
                <span className="hidden sm:block">🇵🇭 Philippines</span>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-stretch">
            {/* Donut */}
            <div className="bg-[#FFFBE6] rounded-[22px] p-9 flex flex-col items-center border-[1.5px] border-[#347928]/10">
              <div className="relative w-[200px] h-[200px] mb-7">
                <svg className="w-[200px] h-[200px] -rotate-90" viewBox="0 0 160 160">
                  <circle fill="none" stroke="#ddf5c8" strokeWidth="22" cx="80" cy="80" r="60" />
                  <circle fill="none" stroke="#FCCD2A" strokeWidth="22" cx="80" cy="80" r="60"
                    strokeDasharray={CIRC} strokeDashoffset={0} />
                  <circle fill="none" stroke="#347928" strokeWidth="22" strokeLinecap="round"
                    cx="80" cy="80" r="60"
                    strokeDasharray={CIRC}
                    strokeDashoffset={greenOffset}
                    style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(0.4,0,0.2,1)" }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-['Playfair_Display'] font-black text-4xl text-[#347928] leading-none">75%</span>
                  <span className="text-[0.68rem] text-[#556b4a] font-semibold uppercase tracking-wider mt-1">Need New<br />Solution</span>
                </div>
              </div>
              <div className="flex flex-col gap-3.5 w-full">
                {[
                  { dot: "bg-[#347928]", title: "Need a New Healthcare Solution", desc: "They expressed the need for a more affordable, accessible, and convenient healthcare service.", pct: "75%", pctColor: "text-[#347928]" },
                  { dot: "bg-[#FCCD2A] border border-[#c9a200]", title: "Do Not Need a New Solution", desc: "They are satisfied with the current healthcare services available to them.", pct: "25%", pctColor: "text-[#b89000]" },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className={`w-3.5 h-3.5 rounded-full flex-shrink-0 mt-0.5 ${item.dot}`} />
                    <div className="flex-1">
                      <div className="font-bold text-sm text-[#1a2e14] leading-tight">{item.title}</div>
                      <div className="text-xs text-[#556b4a] mt-0.5 leading-snug">{item.desc}</div>
                    </div>
                    <span className={`font-['Playfair_Display'] font-black text-xl flex-shrink-0 ${item.pctColor}`}>{item.pct}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Insights */}
            <div className="bg-[#347928] rounded-[22px] p-8 flex flex-col gap-5 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-44 h-44 bg-[#C0EBA6]/10 rounded-full pointer-events-none" />
              <span className="inline-flex items-center gap-1.5 bg-[#FCCD2A] text-[#1a2e14] text-[0.72rem] font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full w-fit z-10">
                🔑 Key Insight
              </span>
              <h3 className="font-['Playfair_Display'] font-black text-xl text-white leading-tight z-10">
                Majority of Respondents Struggle with Access to Affordable Healthcare
              </h3>
              <p className="text-white/60 text-sm z-10 leading-relaxed">
                100 respondents · Online interview method · eAlaga Problem Interview &amp; Survey
              </p>
              <div className="flex flex-col gap-3 z-10">
                {[
                  { icon: "📊", text: <><strong className="text-white">3 in 4 Filipinos surveyed</strong> expressed the need for a more affordable, accessible, and convenient healthcare service.</> },
                  { icon: "💸", text: <><strong className="text-white">High demand for low-cost and accessible medical services</strong> — respondents cited expensive fees, limited facilities, and long travel as primary barriers.</> },
                  { icon: "✅", text: <><strong className="text-white">Strong opportunity for eAlaga</strong> — the data indicates a clear, validated market need for an affordable digital healthcare platform for Filipinos.</> },
                ].map((point, i) => (
                  <div key={i} className="flex items-start gap-3 border border-white/10 rounded-xl p-3.5 hover:bg-white/10 transition-colors"
                    style={{ background: "rgba(255,255,255,0.09)" }}>
                    <span className="text-xl flex-shrink-0 mt-0.5">{point.icon}</span>
                    <p className="text-white/85 text-[0.83rem] leading-relaxed">{point.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#FFFBE6] rounded-2xl px-6 py-5 mt-6 border-[1.5px] border-[#347928]/12">
            <div>
              <h4 className="font-bold text-[0.98rem] text-[#1a2e14] mb-0.5">Be Part of the eAlaga Community</h4>
              <p className="text-sm text-[#556b4a]">Join the Filipinos who are taking a stand for affordable, accessible healthcare. Sign up today — it's free.</p>
            </div>
            <Link href="/register" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#347928] text-white font-semibold text-sm no-underline whitespace-nowrap shadow-[0_6px_24px_rgba(52,121,40,0.30)] hover:bg-[#235119] hover:-translate-y-0.5 transition-all">
              💬 Get Started for Free
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ── Problems ──────────────────────────────────────────────────────────────────

const problems = [
  "Limited access to affordable and quality healthcare services in rural and low-income communities where facilities and professionals are scarce.",
  "Shortage of medical professionals and limited healthcare facilities in underserved areas, leading to long waiting times and inadequate care.",
  "High cost of consultation and medicines forces many families to choose between food and medical attention — a decision no one should have to make.",
  "Lack of reliable and accessible health information leads people to rely on social media and unverified sources for medical guidance.",
  "People delay check-ups, self-medicate using pharmacy medicines, or ignore early symptoms — resulting in worsening and preventable health conditions.",
  "A growing gap between the availability of smartphones and internet access versus low-cost, user-friendly digital healthcare platforms.",
  "Long travel distances to clinics and barangay health centers make regular check-ups impractical for many rural and working-class Filipinos.",
  "Delayed diagnosis and self-medication cases lead to increased out-of-pocket healthcare expenses and low access to preventive care.",
];

const barData = [
  { label: "No nearby clinic", pct: 72 },
  { label: "Can't afford fees", pct: 68 },
  { label: "Self-medicate", pct: 61 },
  { label: "Delay check-ups", pct: 77 },
  { label: "Use social media for health", pct: 54 },
];

function Problems() {
  return (
    <section id="problems" className="py-20 px-[5%] bg-[#FFFBE6]">
      <Reveal>
        <SectionLabel>The Problem We Solve</SectionLabel>
        <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] mb-3 leading-tight"
          style={{ fontSize: "clamp(1.7rem,3vw,2.7rem)" }}>
          Why eAlaga Exists
        </h2>
        <p className="text-[#556b4a] leading-relaxed max-w-[580px]">
          Millions of Filipinos face serious barriers to basic healthcare. eAlaga was built to directly address these challenges head-on.
        </p>
      </Reveal>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-12 mt-12 items-start">
        <Reveal>
          <div className="flex flex-col gap-2.5">
            {problems.map((text, i) => (
              <div key={i}
                className="flex items-start gap-3.5 p-4 bg-white rounded-xl border-l-4 border-transparent hover:border-[#FCCD2A] hover:shadow-[0_6px_24px_rgba(0,0,0,0.07)] hover:translate-x-1 transition-all duration-300">
                <div className="w-[26px] h-[26px] flex-shrink-0 rounded-lg bg-[#C0EBA6] text-[#347928] font-extrabold text-[0.7rem] flex items-center justify-center">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <p className="text-sm text-[#556b4a] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={150}>
          <div className="bg-white rounded-[22px] p-7 shadow-[0_8px_40px_rgba(52,121,40,0.08)] lg:sticky lg:top-24">
            <div className="flex items-center gap-3.5 mb-5">
              <span className="text-3xl">📊</span>
              <div>
                <h3 className="font-['DM_Serif_Display'] text-[1.1rem] text-[#1a2e14]">Healthcare Access in PH</h3>
                <p className="text-xs text-[#556b4a]">Key challenges facing Filipino communities</p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 mb-5">
              {barData.map((item) => (
                <div key={item.label} className="flex items-center justify-between pb-2 border-b border-[#347928]/08 last:border-none">
                  <span className="text-sm text-[#556b4a] w-40 flex-shrink-0">{item.label}</span>
                  <div className="flex-1 mx-3 h-1.5 bg-[#C0EBA6] rounded-full">
                    <div className="h-full bg-[#347928] rounded-full" style={{ width: `${item.pct}%` }} />
                  </div>
                  <span className="text-xs font-bold text-[#347928]">{item.pct}%</span>
                </div>
              ))}
            </div>
            <div className="bg-[#347928] text-white rounded-xl p-4 text-center">
              <p className="text-sm opacity-85 mb-3 leading-relaxed">
                eAlaga is designed to address these barriers — affordable, accessible, and always available.
              </p>
              <Link href="/register" className="inline-flex items-center justify-center gap-2 bg-[#FCCD2A] text-[#1a2e14] px-5 py-2 rounded-lg font-bold text-sm hover:scale-[1.03] transition-transform no-underline">
                Start for Free →
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ── Who We Serve ──────────────────────────────────────────────────────────────

const users = [
  { emoji: "🏡", label: "Rural Communities", desc: "Individuals far from hospitals who need accessible medical advice without long travel." },
  { emoji: "👷", label: "Working-Class", desc: "Everyday workers who can't afford time off or high consultation fees at private clinics." },
  { emoji: "🎓", label: "Students & Families", desc: "Young Filipinos seeking reliable health guidance without expensive medical bills." },
  { emoji: "👴", label: "Elderly People", desc: "Senior citizens who need regular health monitoring from the comfort of home." },
  { emoji: "📱", label: "Mobile-First Users", desc: "Smartphone users in areas with limited healthcare who rely on mobile for services." },
];

function WhoWeServe() {
  return (
    <section className="py-20 px-[5%] bg-white">
      <Reveal className="text-center">
        <SectionLabel center>Who We Serve</SectionLabel>
        <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] leading-tight mb-3"
          style={{ fontSize: "clamp(1.7rem,3vw,2.7rem)" }}>
          Built for Every Filipino
        </h2>
        <p className="text-[#556b4a] leading-relaxed max-w-[580px] mx-auto">
          eAlaga serves the people who need affordable and accessible healthcare the most.
        </p>
      </Reveal>
      <Reveal delay={100}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 mt-12">
          {users.map((u) => (
            <div key={u.label}
              className="group bg-[#FFFBE6] rounded-2xl p-6 text-center border-[1.5px] border-transparent hover:bg-[#347928] hover:border-[#347928] hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <span className="text-3xl mb-2.5 block">{u.emoji}</span>
              <div className="font-bold text-sm text-[#1a2e14] group-hover:text-white transition-colors mb-1">{u.label}</div>
              <div className="text-xs text-[#556b4a] leading-relaxed group-hover:text-white transition-colors">{u.desc}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

// ── Solutions ─────────────────────────────────────────────────────────────────

const solutions = [
  { icon: "🏥", title: "Instead of long clinic trips", desc: "eAlaga connects you to a licensed doctor in minutes — no commute, no waiting in line, just real medical advice on your phone." },
  { icon: "💊", title: "Instead of dangerous self-medication", desc: "Get a proper diagnosis and prescription from a qualified doctor rather than guessing at the pharmacy and risking your health." },
  { icon: "🌐", title: "Instead of unreliable Google searches", desc: "Access verified health information reviewed by licensed Filipino healthcare professionals — trusted answers, not social media guesses." },
  { icon: "⏰", title: "Instead of ignoring early symptoms", desc: "Our symptom checker and 24/7 access encourages early detection — preventing minor issues from becoming costly emergencies." },
];

function Solutions() {
  return (
    <section className="py-20 px-[5%] bg-[#FFFBE6]">
      <Reveal>
        <SectionLabel>Current Situation vs. eAlaga</SectionLabel>
        <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] mb-3 leading-tight"
          style={{ fontSize: "clamp(1.7rem,3vw,2.7rem)" }}>
          How eAlaga Changes<br />the Healthcare Game
        </h2>
        <p className="text-[#556b4a] leading-relaxed max-w-[580px]">
          Most Filipinos turn to inadequate alternatives. eAlaga provides a better path forward.
        </p>
      </Reveal>
      <Reveal delay={100}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-12">
          {solutions.map((s) => (
            <div key={s.title}
              className="bg-white rounded-[18px] p-6 flex flex-col sm:flex-row gap-4 border-[1.5px] border-transparent hover:border-[#C0EBA6] hover:shadow-[0_12px_40px_rgba(52,121,40,0.10)] hover:-translate-y-0.5 transition-all duration-300">
              <div className="w-[50px] h-[50px] flex-shrink-0 rounded-[13px] bg-[#C0EBA6] flex items-center justify-center text-2xl">
                {s.icon}
              </div>
              <div>
                <h3 className="font-bold text-[0.97rem] text-[#1a2e14] mb-1.5">{s.title}</h3>
                <p className="text-sm text-[#556b4a] leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

// ── Feelings ──────────────────────────────────────────────────────────────────

const feelings = [
  { emoji: "😟", title: "Worried About Health", desc: "Uncertain about a symptom and afraid of what it might mean — we give you real answers." },
  { emoji: "😰", title: "Stressed by High Costs", desc: "Medical bills that feel out of reach — eAlaga makes professional care genuinely affordable." },
  { emoji: "🙏", title: "Desire for Easy Access", desc: "Healthcare that fits into real life — available when and where you need it most." },
  { emoji: "😕", title: "Uncertain & Confused", desc: "Not knowing what to do — we provide clarity from trusted healthcare professionals." },
  { emoji: "😨", title: "Fear of Worsening", desc: "eAlaga encourages early action before health problems escalate into emergencies." },
];

function Feelings() {
  return (
    <section className="py-20 px-[5%] relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #347928 0%, #2a6321 100%)" }}>
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle at 90% 10%, rgba(252,205,42,0.12) 0%, transparent 45%), radial-gradient(circle at 10% 90%, rgba(192,235,166,0.10) 0%, transparent 45%)" }} />
      <Reveal className="relative z-10">
        <SectionLabel light>Understanding Our Users</SectionLabel>
        <h2 className="font-['Playfair_Display'] font-black text-white mb-3 leading-tight"
          style={{ fontSize: "clamp(1.7rem,3vw,2.7rem)" }}>
          We Understand How You Feel
        </h2>
        <p className="text-white/65 leading-relaxed max-w-[580px]">
          eAlaga was built with empathy for the real emotions Filipinos face when it comes to healthcare access.
        </p>
      </Reveal>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 mt-12 relative z-10">
        {feelings.map((f, i) => (
          <Reveal key={f.title} delay={i * 75}>
            <div className="border border-white/15 rounded-2xl p-6 text-center hover:translate-y-[-4px] transition-all duration-300"
              style={{ background: "rgba(255,255,255,0.08)" }}>
              <span className="text-[1.9rem] mb-2.5 block">{f.emoji}</span>
              <div className="font-bold text-sm text-white mb-1">{f.title}</div>
              <div className="text-xs text-white/60 leading-relaxed">{f.desc}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ── CTA ───────────────────────────────────────────────────────────────────────

function CTA() {
  return (
    <section className="py-20 px-[5%] bg-white text-center">
      <Reveal>
        <div className="relative bg-[#FFFBE6] border-[1.5px] border-[#347928]/12 rounded-[26px] p-12 md:p-20 max-w-[820px] mx-auto overflow-hidden">
          <div className="absolute -top-14 -right-14 w-48 h-48 bg-[#C0EBA6] rounded-full opacity-50 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-[#FCCD2A] rounded-full opacity-40 pointer-events-none" />
          <div className="relative z-10">
            <span className="inline-block bg-[#FCCD2A] text-[#1a2e14] text-[0.76rem] font-bold uppercase tracking-wider px-4 py-1.5 rounded-full mb-4">
              🌿 Free to Start
            </span>
            <h2 className="font-['Playfair_Display'] font-black text-[#1a2e14] mb-3 leading-tight"
              style={{ fontSize: "clamp(1.6rem,3vw,2.6rem)" }}>
              Your Health Matters.<br />Start Your eAlaga Journey Today.
            </h2>
            <p className="text-[#556b4a] leading-relaxed mb-7 max-w-xl mx-auto">
              Join thousands of Filipinos who are taking charge of their health with affordable, accessible, and reliable online medical consultations. Sign up in minutes — it's free.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#347928] text-white font-semibold text-sm no-underline shadow-[0_6px_24px_rgba(52,121,40,0.30)] hover:bg-[#235119] hover:-translate-y-0.5 transition-all">
                💬 Consult a Doctor Now
              </Link>
              <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FCCD2A] text-[#1a2e14] font-semibold text-sm no-underline shadow-[0_6px_20px_rgba(252,205,42,0.35)] hover:-translate-y-0.5 transition-all">
                📋 Create Free Account
              </Link>
            </div>
            <p className="mt-4 text-xs text-[#556b4a]">
              ✓ No registration fee &nbsp;·&nbsp; ✓ Licensed doctors &nbsp;·&nbsp; ✓ Available 24/7 &nbsp;·&nbsp; ✓ Mobile-friendly
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────

const footerLinks: Record<string, string[]> = {
  Services: ["Online Consultation", "Symptom Checker", "Health Information", "Digital Prescriptions", "Preventive Care"],
  Company: ["About eAlaga", "Our Doctors", "How It Works", "Blog & Health Tips", "Contact Us"],
  Support: ["FAQ", "Privacy Policy", "Terms of Service", "Help Center", "Report an Issue"],
};

function Footer() {
  return (
    <footer className="bg-[#235119] px-[5%] pt-14 pb-7 text-white/65">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-9 mb-9">
        <div>
          <a href="#" className="flex items-center gap-2.5 no-underline mb-3.5">
            <div className="w-9 h-9 bg-[#347928] rounded-xl flex items-center justify-center text-lg">🩺</div>
            <div className="flex flex-col leading-tight">
              <span className="font-['Playfair_Display'] font-black text-[1.25rem] text-[#C0EBA6]">eAlaga</span>
              <span className="text-[0.58rem] text-white/40 font-medium tracking-[0.04em] uppercase">Affordable Healthcare Anytime, Anywhere</span>
            </div>
          </a>
          <p className="text-sm leading-relaxed text-white/55 max-w-[270px]">
            A low-cost digital healthcare platform connecting Filipinos to licensed medical professionals — designed for rural and low-income communities across the Philippines.
          </p>
        </div>
        {Object.entries(footerLinks).map(([heading, links]) => (
          <div key={heading}>
            <h4 className="font-bold text-[0.82rem] text-white mb-3.5 tracking-wide">{heading}</h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-2">
              {links.map((link) => (
                <li key={link}>
                  <a href="#" className="text-white/55 text-[0.81rem] no-underline hover:text-[#C0EBA6] transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 pt-5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>© 2025 eAlaga. All rights reserved. Built for Filipino communities. 🇵🇭</span>
        <span>Designed with ❤️ for <a href="#" className="text-[#C0EBA6] no-underline hover:underline">accessible healthcare</a></span>
      </div>
    </footer>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function Homepage() {
    const { auth } = usePage<SharedData>().props;
    // Redirect to dashboard if user is already logged in
    useEffect(() => {
        if (auth.user) {
            window.location.href = '/patient/dashboard';
        }
    }, [auth.user]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display:ital@0;1&display=swap');

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(22px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-10px); }
        }

        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #FFFBE6; }
        ::-webkit-scrollbar-thumb { background: #C0EBA6; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #347928; }
      `}</style>

      <div className="font-['DM_Sans',sans-serif] bg-[#FFFBE6] text-[#1a2e14] overflow-x-hidden scroll-smooth">
        <Navbar />
        <Hero />
        <Services />
        <About />
        <Survey />
        <Problems />
        <WhoWeServe />
        <Solutions />
        <Feelings />
        <CTA />
        <Footer />
      </div>
    </>
  );
}