import Link from 'next/link';
import { Camera, LayoutDashboard, Leaf, Recycle, MapPin, Sparkles, Shield, ArrowRight, Award, Wifi } from 'lucide-react';

export default function Home() {
    return (
        <div className="bg-white overflow-x-hidden pt-20">

            {/* Hero Section */}
            <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-gray-50">
                {/* Background grid pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:40px_40px] opacity-60"></div>
                <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-saffron/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-templegreen/10 rounded-full blur-3xl translate-x-1/4 translate-y-1/4"></div>

                <div className="container mx-auto px-6 max-w-7xl relative z-10 py-20">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-600 py-2 px-5 rounded-full text-xs font-black uppercase tracking-[0.2em] mb-8 shadow-sm">
                            <Wifi size={14} className="text-templegreen" />
                            Live AI Waste Network · TempleCity
                        </div>

                        <h1 className="text-7xl lg:text-9xl font-black text-gray-900 leading-[0.85] mb-8 tracking-tighter">
                            Cleaner<br />
                            <span className="text-saffron">City.</span><br />
                            <span className="text-templegreen">Smarter</span><br />
                            Future.
                        </h1>

                        <p className="text-xl font-bold text-gray-500 max-w-lg leading-relaxed mb-12">
                            Scan, report, and earn rewards for keeping TempleCity clean. AI-powered detection + real-time city dashboard + smart truck routing.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link href="/citizen" className="btn-saffron text-base py-5 px-10 rounded-2xl group shadow-xl shadow-orange-100">
                                <Camera size={20} />
                                Citizen Hub
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link href="/dashboard" className="flex items-center gap-3 bg-white text-gray-900 border-2 border-gray-200 text-base font-bold py-5 px-10 rounded-2xl hover:border-gray-400 hover:-translate-y-1 transition-all shadow-sm">
                                <LayoutDashboard size={20} />
                                Admin Dashboard
                            </Link>
                        </div>
                    </div>

                    {/* Floating stat cards */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-4 max-w-[260px]">
                        <StatCard value="4.2k+" label="Waste Reports Filed" color="bg-orange-50 border-orange-100" icon="📍" />
                        <StatCard value="89%" label="AI Detection Accuracy" color="bg-green-50 border-green-100" icon="🤖" />
                        <StatCard value="12.5t" label="Waste Collected (kg)" color="bg-blue-50 border-blue-100" icon="♻️" />
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-32 bg-white">
                <div className="container mx-auto px-6 max-w-7xl">
                    <div className="flex flex-col lg:flex-row gap-16 items-start">

                        <div className="flex-1 sticky top-32">
                            <div className="text-xs font-black uppercase tracking-[0.3em] text-saffron mb-6">How It Works</div>
                            <h2 className="text-5xl font-black text-gray-900 mb-8 leading-none">
                                Three steps<br />to a cleaner<br />city.
                            </h2>
                            <p className="text-lg font-bold text-gray-400 mb-10 leading-relaxed">
                                Citizens scan waste with AI, earn reward points. City administrators monitor in real-time and dispatch optimized collection routes.
                            </p>
                            <Link href="/auth" className="btn-saffron inline-flex py-4 px-8 rounded-2xl text-sm">
                                Get Started Free <ArrowRight size={16} />
                            </Link>
                        </div>

                        <div className="flex-1 flex flex-col gap-6">
                            <FeatureStep
                                num="01" icon={<Camera size={28} />}
                                title="Scan with AI Camera"
                                desc="Open the TempleCity app, point your camera at any waste. Our AI classifies it instantly — Plastic, Organic, Metal, Paper, or Mixed."
                                color="bg-orange-50 text-saffron"
                            />
                            <FeatureStep
                                num="02" icon={<Award size={28} />}
                                title="Earn City Clean Points"
                                desc="Get 1–2 Clean Points per verified report. Accumulate badges: Civic Hero, City Guardian, Urban Champion."
                                color="bg-yellow-50 text-yellow-600"
                            />
                            <FeatureStep
                                num="03" icon={<MapPin size={28} />}
                                title="City Action in Real-Time"
                                desc="Your report hits the live city dashboard instantly. Operators see risk zones, heatmaps, and dispatch the nearest truck automatically."
                                color="bg-green-50 text-templegreen"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Banner */}
            <section className="py-20 bg-gray-900">
                <div className="container mx-auto px-6 max-w-7xl grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
                    <BigStat num="98%" label="Reports Actioned" />
                    <BigStat num="2.1t" label="Plastic Recycled" />
                    <BigStat num="1,240" label="Active Citizens" />
                    <BigStat num="65%" label="CO₂ Reduction" />
                </div>
            </section>

            {/* CTA */}
            <section className="py-32 px-6">
                <div className="container mx-auto max-w-5xl bg-saffron rounded-[3rem] p-16 text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,#FF9933,#e07000)]"></div>
                    <div className="relative z-10">
                        <h2 className="text-5xl lg:text-7xl font-black text-white leading-none mb-6">
                            Make TempleCity<br />shine.
                        </h2>
                        <p className="text-xl font-bold text-white/80 mb-10">
                            Join 1,240+ citizens already cleaning the city and earning rewards.
                        </p>
                        <Link href="/auth" className="inline-flex items-center gap-3 bg-white text-gray-900 font-black py-5 px-12 rounded-2xl text-lg hover:scale-105 transition-all shadow-2xl">
                            Join the Network <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}

const StatCard = ({ value, label, color, icon }: any) => (
    <div className={`bg-white border rounded-3xl p-6 shadow-xl ${color}`}>
        <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">{icon}</span>
            <span className="text-3xl font-black text-gray-900">{value}</span>
        </div>
        <p className="text-xs font-black uppercase text-gray-400 tracking-widest">{label}</p>
    </div>
);

const FeatureStep = ({ num, icon, title, desc, color }: any) => (
    <div className="bg-gray-50 hover:bg-white border border-gray-100 hover:border-gray-200 rounded-3xl p-8 transition-all hover:shadow-xl group flex gap-6">
        <div className={`w-16 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform ${color}`}>
            {icon}
        </div>
        <div>
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300 mb-1">{num}</div>
            <h3 className="text-xl font-black text-gray-900 mb-2">{title}</h3>
            <p className="text-sm font-bold text-gray-400 leading-relaxed">{desc}</p>
        </div>
    </div>
);

const BigStat = ({ num, label }: any) => (
    <div>
        <div className="text-5xl font-black text-white mb-2">{num}</div>
        <div className="text-xs font-black uppercase text-gray-500 tracking-widest">{label}</div>
    </div>
);
