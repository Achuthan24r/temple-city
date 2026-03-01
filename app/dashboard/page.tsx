'use client';

import React, { useEffect, useState } from 'react';
import { MapComponent } from '@/components/Map';
import { DashboardCharts } from '@/components/DashboardCharts';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, limit, where, Timestamp } from 'firebase/firestore';
import { Shield, Recycle, Droplets, Leaf, TrendingUp, Activity, ArrowUpRight, Users, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

type Report = {
    id: string;
    wasteType: string;
    wasteLabel: string;
    confidence: number;
    points: number;
    risk: string;
    location: { lat: number; lng: number };
    timestamp: any;
    userId: string;
};

function clsx(...c: any[]) { return c.filter(Boolean).join(' '); }

export default function DashboardPage() {
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalUsers, setTotalUsers] = useState(0);

    const { user, loading: authLoading, isDemo } = useAuth();
    const router = useRouter();

    // Guard route: Only Industry/Admin allowed
    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                // Not logged in at all, kick to login
                router.replace('/auth');
            } else if ((user as any).role === 'citizen') {
                // Logged in as normal citizen, kick to citizen app
                router.replace('/citizen');
            }
        }
    }, [user, authLoading, router]);

    // Live subscription to waste reports
    useEffect(() => {
        const q = query(collection(db, 'wasteReports'), orderBy('timestamp', 'desc'), limit(50));
        const unsub = onSnapshot(q, (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Report));
            setReports(data);
            setLoading(false);
        }, () => setLoading(false));
        return () => unsub();
    }, []);

    // Derived stats
    const plasticKg = (reports.filter(r => r.wasteType === 'PLASTIC').length * 0.8).toFixed(1);
    const fuelLiters = (Number(plasticKg) * 0.82).toFixed(1);
    const co2Saved = (Number(plasticKg) * 2.3).toFixed(1);
    const verifiedCount = reports.filter(r => r.points > 0).length;
    const highRiskCount = reports.filter(r => r.risk === 'high').length;
    const totalPoints = reports.reduce((sum, r) => sum + (r.points || 0), 0);

    // Cleanliness score (simple formula)
    const cleanlinessScore = reports.length === 0 ? 100
        : Math.max(0, Math.min(100, Math.round(100 - (highRiskCount / Math.max(1, reports.length)) * 60)));

    // Map markers from real reports
    const mapMarkers = reports.slice(0, 20).map(r => ({
        id: r.id,
        pos: r.location,
        risk: r.risk || 'low',
        type: r.wasteLabel,
        density: r.confidence
    }));

    if (authLoading || !user || (user as any).role === 'citizen') {
        return (
            <div className="bg-gray-50 min-h-screen pt-24 pb-32 flex flex-col items-center justify-center">
                <Loader2 size={48} className="animate-spin text-templegreen mb-4" />
                <p className="text-xs font-black uppercase tracking-widest text-gray-400">Verifying Industry Access...</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen pt-24 pb-32 px-6">
            <div className="container mx-auto max-w-7xl">

                {/* Header */}
                <div className="flex flex-col lg:flex-row justify-between items-start gap-10 mb-14">
                    <div className="flex-1">
                        <div className="inline-flex items-center gap-2 bg-green-50 text-templegreen px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-5 border border-green-100">
                            <div className="w-1.5 h-1.5 rounded-full bg-templegreen animate-pulse" />
                            Live · {reports.length} Reports Synced
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-black text-gray-900 leading-tight mb-3">
                            TempleCity<br />Operations Dashboard
                        </h1>
                        <p className="text-base font-bold text-gray-400 max-w-lg">
                            Real-time waste reports from citizens, auto-synced from Firestore. Dispatch cleaning crews, track impact.
                        </p>
                    </div>

                    {/* Live Cleanliness Score */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl flex items-center gap-8 min-w-[320px]">
                        <div className="relative w-28 h-28 flex-shrink-0">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 112 112">
                                <circle cx="56" cy="56" r="48" fill="transparent" stroke="#f1f5f9" strokeWidth="10" />
                                <circle
                                    cx="56" cy="56" r="48"
                                    fill="transparent"
                                    stroke={cleanlinessScore > 70 ? '#138808' : cleanlinessScore > 40 ? '#FF9933' : '#ef4444'}
                                    strokeWidth="10"
                                    strokeDasharray={48 * 2 * Math.PI}
                                    strokeDashoffset={(1 - cleanlinessScore / 100) * 48 * 2 * Math.PI}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-black text-gray-900 leading-none">{cleanlinessScore}</span>
                                <span className="text-[8px] font-black text-gray-400 uppercase">Score</span>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-gray-900 mb-1">City Health</h3>
                            <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Live Cleanliness Index</p>
                            <div className="flex items-center gap-2 text-templegreen font-black text-xs">
                                <TrendingUp size={14} />
                                {highRiskCount} HIGH RISK ZONES
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
                    <SummaryCard icon={<Recycle size={24} />} value={`${plasticKg} kg`} label="Plastic Collected" color="bg-orange-50 text-saffron" trend={`${reports.filter(r => r.wasteType === 'PLASTIC').length} reports`} />
                    <SummaryCard icon={<Droplets size={24} />} value={`${fuelLiters} L`} label="Fuel Equivalent" color="bg-blue-50 text-blue-600" trend="Estimated output" />
                    <SummaryCard icon={<Leaf size={24} />} value={`${co2Saved} kg`} label="CO₂ Saved" color="bg-green-50 text-templegreen" trend="vs. landfill" />
                    <SummaryCard icon={<Shield size={24} />} value={verifiedCount.toString()} label="Verified Reports" color="bg-slate-50 text-slate-700" trend={`${totalPoints} pts awarded`} />
                </div>

                {/* Alerts if high-risk reports */}
                {highRiskCount > 0 && (
                    <div className="mb-10 bg-red-50 border border-red-100 rounded-2xl p-5 flex items-center gap-4">
                        <AlertCircle size={20} className="text-red-500 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-black text-red-700">{highRiskCount} High-Risk Zone{highRiskCount > 1 ? 's' : ''} Detected</p>
                            <p className="text-xs font-bold text-red-400">Enable Smart Truck Route on the map to dispatch cleaning crews automatically.</p>
                        </div>
                    </div>
                )}

                {/* Live Map */}
                <div className="mb-14">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-black text-gray-900">Live Waste Map</h2>
                        <div className="flex items-center gap-2 bg-green-50 text-templegreen py-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest border border-green-100">
                            <Activity size={14} className="animate-pulse" />
                            {loading ? 'Syncing...' : 'Firestore Live'}
                        </div>
                    </div>
                    <MapComponent
                        apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "YOUR_API_KEY"}
                        liveMarkers={mapMarkers}
                    />
                </div>

                {/* Recent Reports Table */}
                {reports.length > 0 && (
                    <div className="mb-14 bg-white rounded-3xl border border-gray-100 shadow-lg overflow-hidden">
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                            <h2 className="text-xl font-black text-gray-900">Recent Reports</h2>
                            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">{reports.length} total</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 text-left">
                                        <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400">Type</th>
                                        <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400">Confidence</th>
                                        <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400">Risk</th>
                                        <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400">Points</th>
                                        <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400">Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports.slice(0, 10).map(r => (
                                        <tr key={r.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-black text-gray-900">{r.wasteLabel || r.wasteType}</td>
                                            <td className="px-6 py-4 font-bold text-gray-500">{r.confidence}%</td>
                                            <td className="px-6 py-4">
                                                <span className={clsx(
                                                    "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase",
                                                    r.risk === 'high' ? 'bg-red-50 text-red-600' :
                                                        r.risk === 'medium' ? 'bg-orange-50 text-saffron' :
                                                            'bg-green-50 text-templegreen'
                                                )}>{r.risk}</span>
                                            </td>
                                            <td className="px-6 py-4 font-black text-templegreen">+{r.points}</td>
                                            <td className="px-6 py-4 font-bold text-gray-400 text-xs">
                                                {r.timestamp?.toDate ? r.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Analytics Charts */}
                <div>
                    <h2 className="text-2xl font-black text-gray-900 mb-6">Analytics</h2>
                    <DashboardCharts reports={reports} />
                </div>
            </div>
        </div>
    );
}

const SummaryCard = ({ icon, value, label, color, trend }: any) => (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all group">
        <div className={clsx("w-12 h-12 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform", color)}>
            {icon}
        </div>
        <div className="text-2xl font-black text-gray-900 mb-1">{value}</div>
        <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">{label}</div>
        <div className="text-[10px] font-bold text-gray-300 flex items-center gap-1">{trend} <ArrowUpRight size={10} /></div>
    </div>
);
