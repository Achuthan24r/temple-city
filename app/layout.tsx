import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import { AuthProvider } from '@/lib/auth';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata: Metadata = {
    title: 'TempleCity – Smart City Cleanliness Network',
    description: 'AI-powered waste detection, citizen reporting, and smart routing for a cleaner TempleCity.',
    keywords: ['smart city', 'waste management', 'AI detection', 'civic cleanliness', 'TempleCity'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body className={`${outfit.variable} font-outfit`}>
                <AuthProvider>
                    <Navbar />
                    <main className="min-h-screen">
                        {children}
                    </main>
                    <footer className="py-10 bg-gray-900 text-gray-400 border-t border-gray-800">
                        <div className="container mx-auto px-6 max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="text-xl">🏙️</div>
                                <span className="font-black text-white">TempleCity</span>
                                <span className="text-gray-600">·</span>
                                <span className="text-sm font-bold">Smart City Cleanliness</span>
                            </div>
                            <p className="text-xs font-bold text-gray-600 uppercase tracking-widest">
                                © 2026 TempleCity Initiative · AI Waste Network
                            </p>
                        </div>
                    </footer>
                </AuthProvider>
            </body>
        </html>
    );
}
