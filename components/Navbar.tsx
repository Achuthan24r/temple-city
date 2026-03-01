'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, LayoutDashboard, Home, User } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '@/lib/auth';

const Navbar = () => {
    const pathname = usePathname();
    const { user, loading } = useAuth();

    return (
        <>
            {/* Desktop Top Bar */}
            <nav className="fixed top-0 left-0 right-0 h-20 bg-white border-b border-gray-100 z-[1000] flex items-center shadow-sm">
                <div className="container mx-auto px-6 flex justify-between items-center w-full max-w-7xl">
                    <Link href="/" className="flex items-center gap-3 no-underline decoration-transparent group">
                        <div className="text-2xl p-2 bg-orange-50 rounded-xl shadow-inner group-hover:scale-110 transition-transform">🏙️</div>
                        <div>
                            <span className="font-black text-2xl text-gray-900">Temple</span>
                            <span className="font-black text-2xl text-saffron">City</span>
                        </div>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-2">
                        <Link
                            href="/citizen"
                            className={clsx(
                                "font-bold py-2.5 px-5 rounded-xl transition-all text-sm",
                                pathname.includes('/citizen')
                                    ? "text-saffron bg-orange-50 shadow-sm"
                                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                            )}
                        >
                            Citizen Hub
                        </Link>
                        <Link
                            href="/dashboard"
                            className={clsx(
                                "font-bold py-2.5 px-5 rounded-xl transition-all text-sm",
                                pathname.includes('/dashboard')
                                    ? "text-saffron bg-orange-50 shadow-sm"
                                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                            )}
                        >
                            Admin Dashboard
                        </Link>

                        {!loading && user ? (
                            <Link
                                href="/profile"
                                className="ml-2 bg-saffron text-white px-6 py-2.5 rounded-xl font-bold hover:bg-orange-600 transition-all hover:-translate-y-0.5 shadow-md text-sm cursor-pointer"
                            >
                                Profile
                            </Link>
                        ) : (
                            <Link
                                href="/auth"
                                className="ml-2 bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-gray-700 transition-all hover:-translate-y-0.5 shadow-md text-sm cursor-pointer"
                            >
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile Bottom Bar */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-gray-100 z-[1000] flex justify-around items-center px-4 shadow-lg">
                <NavLink href="/" active={pathname === '/'} icon={<Home size={22} />} label="Home" activeColor="text-saffron" />
                <NavLink href="/citizen" active={pathname.includes('/citizen')} icon={<Camera size={22} />} label="Citizen" activeColor="text-saffron" />
                <NavLink href="/dashboard" active={pathname.includes('/dashboard')} icon={<LayoutDashboard size={22} />} label="Admin" activeColor="text-saffron" />
                {!loading ? (
                    <NavLink href={user ? "/profile" : "/auth"} active={pathname.includes('/auth') || pathname.includes('/profile')} icon={<User size={22} />} label={user ? "Profile" : "Account"} activeColor="text-saffron" />
                ) : (
                    <NavLink href="/auth" active={pathname.includes('/auth') || pathname.includes('/profile')} icon={<User size={22} />} label="Account" activeColor="text-saffron" />
                )}
            </div>
        </>
    );
};

const NavLink = ({ href, active, icon, label, activeColor }: { href: string; active: boolean; icon: React.ReactNode; label: string; activeColor: string }) => (
    <Link href={href} className="flex flex-col items-center gap-1 no-underline">
        <div className={clsx(
            "p-2.5 rounded-2xl transition-all",
            active ? `${activeColor} bg-orange-50 scale-110` : "text-gray-400"
        )}>
            {icon}
        </div>
        <span className={clsx("text-[10px] font-black uppercase tracking-widest", active ? activeColor : "text-gray-400")}>
            {label}
        </span>
    </Link>
);

export default Navbar;
