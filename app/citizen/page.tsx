import WasteDetector from '@/components/WasteDetector';
import FuelCalculator from '@/components/FuelCalculator';
import { Camera, Shield, MapPin, ArrowRight, Star } from 'lucide-react';

export default function CitizenPage() {
    return (
        <div className="bg-gray-50 min-h-screen pt-24 pb-32 px-6">
            <div className="container mx-auto max-w-lg">

                {/* Header */}
                <div className="mb-10">
                    <div className="text-xs font-black uppercase tracking-[0.3em] text-saffron mb-3">Citizen Scanner</div>
                    <h1 className="text-4xl font-black text-gray-900 leading-none mb-3">
                        Scan &amp; Report<br />City Waste
                    </h1>
                    <p className="text-sm font-bold text-gray-400 leading-relaxed">
                        Point your camera at waste anywhere in TempleCity. Our AI identifies the type and you earn Clean Points instantly.
                    </p>
                </div>

                {/* Live Badges Row */}
                <div className="flex gap-3 mb-8 flex-wrap">
                    <Badge color="bg-orange-50 text-saffron border-orange-100" icon={<Camera size={10} />} label="AI Camera" />
                    <Badge color="bg-green-50 text-templegreen border-green-100" icon={<MapPin size={10} />} label="GPS Tagged" />
                    <Badge color="bg-yellow-50 text-yellow-600 border-yellow-100" icon={<Star size={10} />} label="Points Reward" />
                </div>

                {/* AI Scanner */}
                <div className="relative mb-10">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-saffron/5 blur-3xl rounded-full pointer-events-none"></div>
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-templegreen/5 blur-3xl rounded-full pointer-events-none"></div>
                    <WasteDetector />
                </div>

                {/* Impact Calculator */}
                <div className="mb-10">
                    <FuelCalculator />
                </div>

                {/* Guide */}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-lg">
                    <h3 className="text-xl font-black text-gray-900 mb-6">How It Works</h3>
                    <div className="space-y-6">
                        <Step num="01" title="Aim at Waste" desc="Point your camera at any waste on a street, park, or public area in TempleCity." />
                        <Step num="02" title="Wait for AI" desc="Our model classifies the waste type with a confidence score in under 3 seconds." />
                        <Step num="03" title="Collect Points" desc="Get 1–2 Clean Points per verified report. Spend them for city rewards." />
                    </div>
                    <Link href="/auth" className="mt-8 w-full border-2 border-gray-100 text-gray-400 font-black py-3.5 rounded-2xl text-xs uppercase tracking-widest hover:border-saffron hover:text-saffron transition-all flex items-center justify-center gap-2">
                        Create Account to Save Points <ArrowRight size={14} />
                    </Link>
                </div>
            </div>
        </div>
    );
}

// Must import Link separately since it's a server component
import Link from 'next/link';

const Badge = ({ color, icon, label }: any) => (
    <div className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 border ${color}`}>
        {icon} {label}
    </div>
);

const Step = ({ num, title, desc }: any) => (
    <div className="flex gap-5">
        <div className="text-xs font-black text-saffron bg-orange-50 w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0">{num}</div>
        <div>
            <h4 className="font-black text-gray-900 text-sm mb-1">{title}</h4>
            <p className="text-xs font-bold text-gray-400 leading-snug">{desc}</p>
        </div>
    </div>
);
