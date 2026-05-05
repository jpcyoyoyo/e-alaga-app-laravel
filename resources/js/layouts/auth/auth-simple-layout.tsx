import AppLogoIcon from '@/components/app-logo-icon';
import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#FFFBE6] via-[#C0EBA6]/20 to-[#347928]/10 flex flex-col font-['DM_Sans',sans-serif] text-[#1a2e14] relative overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none opacity-40" style={{ background: 'radial-gradient(ellipse 80% 80% at 70% 50%, rgba(192,235,166,0.4) 0%, transparent 70%)' }} />
            <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full pointer-events-none opacity-30" style={{ background: 'radial-gradient(ellipse 80% 80% at 30% 50%, rgba(52,121,40,0.15) 0%, transparent 70%)' }} />

            {/* Navigation Header */}
            <nav className="bg-[#FFFBE6]/80 backdrop-blur-md border-b border-[#347928]/10 relative z-10">
                <div className="max-w-7xl mx-auto px-[5%] py-4">
                    <div className="flex justify-between items-center h-16">
                        <Link href={route('home')} className="flex items-center gap-2 font-bold text-2xl text-[#347928] hover:text-[#235119] transition-colors">
                            <AppLogoIcon className="size-8 fill-current" />
                            <span>E-Alaga</span>
                        </Link>
                        <div className="flex gap-3">
                            <Link
                                href={route('login')}
                                className="px-4 py-2 text-[#347928] hover:text-[#235119] font-semibold transition-colors text-sm"
                            >
                                Sign In
                            </Link>
                            <Link
                                href={route('register')}
                                className="px-5 py-2 bg-[#347928] text-white rounded-lg hover:bg-[#235119] font-semibold transition-colors text-sm"
                            >
                                Sign Up
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center gap-6 p-6 md:p-10 relative z-10">
                <div className="w-full max-w-md">
                    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-[#347928]/10 p-8 md:p-10 hover:shadow-2xl transition-shadow duration-300">
                        <div className="flex flex-col gap-8">
                            <div className="flex flex-col items-center gap-4 text-center">
                                <div className="text-5xl mb-2">🏥</div>
                                <div className="space-y-3">
                                    <h1 className="text-3xl font-black text-[#1a2e14] font-['Playfair_Display']">{title}</h1>
                                    <p className="text-[#556b4a] text-base leading-relaxed font-medium">{description}</p>
                                </div>
                            </div>
                            {children}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-center mt-8">
                        <p className="text-[#556b4a] text-sm font-medium">
                            © 2024 E-Alaga. Your trusted online healthcare platform
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
