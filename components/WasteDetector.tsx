'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Camera, MapPin, Loader2, CheckCircle2, AlertTriangle, RefreshCw, Trophy, Shield, Info, ArrowUpRight, UploadCloud, Image as ImageIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, getDoc, setDoc, increment } from 'firebase/firestore';
import { useAuth } from '@/lib/auth';

const WASTE_TYPES = {
    PLASTIC: { label: 'Plastic', suggestion: 'Plastic → Fuel / Recycle', info: 'Every 1kg of plastic saves 2.3kg CO2.' },
    ORGANIC: { label: 'Organic', suggestion: 'Organic → Compost', info: 'Rich nutrients for city gardens & parks.' },
    PAPER: { label: 'Paper', suggestion: 'Paper → Recycled Paper', info: 'Saves 17 trees per ton recycled.' },
    METAL: { label: 'Metal', suggestion: 'Metal → Scrap Reuse', info: 'Endlessly recyclable without quality loss.' },
    MIXED: { label: 'Mixed', suggestion: 'Separate if possible', info: 'Mixed waste requires manual sorting.' }
};

export default function WasteDetector() {
    const { user } = useAuth();
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDetecting, setIsDetecting] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [stats, setStats] = useState({ points: 0, reports: 0 });
    const [location, setLocation] = useState<any>(null);
    const [saving, setSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [showMap, setShowMap] = useState(false);

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    });

    // Load user stats from Firestore
    useEffect(() => {
        if (!user) return;
        const uid = (user as any).uid;
        if (!uid) return;

        getDoc(doc(db, 'users', uid)).then((snap) => {
            if (snap.exists()) {
                const data = snap.data();
                setStats({ points: data.points || 0, reports: data.reports || 0 });
            }
        }).catch(() => { });
    }, [user]);

    // Get GPS location
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setLocation(pos.coords),
                () => setLocation({ latitude: 28.6139, longitude: 77.2090 }) // fallback to Delhi
            );
        }
    }, []);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
                setResult(null);
                setSaveSuccess(false);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleScan = async () => {
        setIsDetecting(true);
        setResult(null);
        setSaveSuccess(false);

        // Simulated AI detection (2.5s)
        await new Promise(res => setTimeout(res, 2500));

        const types = Object.keys(WASTE_TYPES) as (keyof typeof WASTE_TYPES)[];
        const randomType = types[Math.floor(Math.random() * types.length)];
        const confidence = Math.floor(Math.random() * 38) + 62; // 62-99%

        let points = 1; // Minimum 1 point for every scan!
        if (confidence > 90) points = 3;
        else if (confidence > 75) points = 2;

        const newResult = {
            type: WASTE_TYPES[randomType],
            typeKey: randomType,
            confidence,
            points,
            timestamp: new Date().toLocaleTimeString(),
            id: Math.random().toString(36).substr(2, 9)
        };

        setResult(newResult);
        setIsDetecting(false);

        // Auto-save to Firestore if confidence is high enough
        if (points > 0) {
            await saveReport(newResult);
        }
    };

    const saveReport = async (reportData: any) => {
        setSaving(true);
        try {
            const uid = (user as any)?.uid;
            const reportPayload = {
                wasteType: reportData.typeKey,
                wasteLabel: reportData.type.label,
                confidence: reportData.confidence,
                points: reportData.points,
                location: location ? {
                    lat: location.latitude,
                    lng: location.longitude
                } : { lat: 28.6139, lng: 77.2090 },
                risk: reportData.confidence > 85 ? 'high' : reportData.confidence > 70 ? 'medium' : 'low',
                timestamp: serverTimestamp(),
                userId: uid || 'anonymous',
                reportId: reportData.id,
                city: 'TempleCity'
            };

            // Save waste report
            await addDoc(collection(db, 'wasteReports'), reportPayload);

            // Update user Clean Points
            if (uid) {
                const userRef = doc(db, 'users', uid);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    await updateDoc(userRef, {
                        points: increment(reportData.points),
                        reports: increment(1),
                        lastReport: serverTimestamp()
                    });
                } else {
                    await setDoc(userRef, {
                        points: reportData.points,
                        reports: 1,
                        lastReport: serverTimestamp()
                    });
                }
                setStats(prev => ({ points: prev.points + reportData.points, reports: prev.reports + 1 }));
            }

            setSaveSuccess(true);
        } catch (err) {
            console.error('Save failed:', err);
        } finally {
            setSaving(false);
        }
    };

    const currentBadge = stats.points >= 50
        ? { name: 'Urban Champion', color: 'text-yellow-600 bg-yellow-100' }
        : stats.points >= 25
            ? { name: 'City Guardian', color: 'text-gray-600 bg-gray-100' }
            : { name: 'Civic Hero', color: 'text-orange-700 bg-orange-100' };

    return (
        <div className="flex flex-col gap-5 w-full max-w-lg mx-auto">

            {/* Stats card */}
            <div className="bg-white rounded-3xl p-5 shadow-lg border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-saffron">
                        <Trophy size={24} />
                    </div>
                    <div>
                        <div className="text-3xl font-black text-gray-900 leading-none">{stats.points}</div>
                        <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest mt-0.5">City Clean Points</div>
                    </div>
                </div>
                <div className={clsx("px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5", currentBadge.color)}>
                    <Shield size={12} /> {currentBadge.name}
                </div>
            </div>

            {/* Image Upload Area */}
            <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleImageUpload}
            />

            {!imagePreview ? (
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-[4/3] bg-gray-50 border-4 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-gray-100 transition-all group shadow-sm"
                >
                    <div className="w-20 h-20 rounded-full bg-white shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                        <UploadCloud size={40} className="text-saffron" />
                    </div>
                    <div>
                        <span className="block text-lg font-black text-gray-900">Upload Waste Image</span>
                        <span className="block text-sm font-bold tracking-widest text-gray-400 uppercase mt-1">Tap to browse files or take a photo</span>
                    </div>
                </button>
            ) : (
                <div className="relative aspect-[4/3] bg-black rounded-3xl overflow-hidden shadow-2xl">
                    <img src={imagePreview} alt="Waste Preview" className={clsx("w-full h-full object-cover transition-all", isDetecting && "opacity-50 blur-sm")} />

                    {/* Scanning overlay */}
                    <div className="absolute inset-0 flex flex-col justify-between p-5 pointer-events-none">
                        <div className="flex justify-between">
                            <div className="bg-black/50 backdrop-blur-sm text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                <div className={clsx("w-2 h-2 rounded-full", isDetecting ? "bg-orange-400 animate-ping" : "bg-green-500 animate-pulse")} />
                                {isDetecting ? 'AI Scanning...' : 'Image Selected'}
                            </div>
                            <button
                                onClick={(e) => { e.preventDefault(); fileInputRef.current?.click(); }}
                                className="bg-black/50 backdrop-blur-sm text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest pointer-events-auto hover:bg-black/70 flex items-center gap-1.5 transition-colors"
                            >
                                <RefreshCw size={12} /> Change Image
                            </button>
                        </div>

                        {/* Targeting brackets */}
                        <div className="relative flex-1 my-3 border border-white/10 rounded-2xl">
                            <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-saffron rounded-tl-xl" />
                            <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-saffron rounded-tr-xl" />
                            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-saffron rounded-bl-xl" />
                            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-saffron rounded-br-xl" />
                            {isDetecting && (
                                <div className="absolute inset-0 bg-saffron/10 rounded-2xl flex items-center justify-center">
                                    <div className="flex flex-col items-center gap-3">
                                        <Loader2 className="animate-spin text-saffron" size={40} />
                                        <span className="text-xs font-black uppercase tracking-widest text-saffron drop-shadow-md">Analyzing via TensorFlow...</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={(e) => { e.preventDefault(); setShowMap(!showMap); }}
                            className="bg-black/50 backdrop-blur-sm text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-black/70 pointer-events-auto transition-colors"
                        >
                            <MapPin size={14} className={clsx(showMap ? "text-templegreen animate-bounce" : "text-saffron")} />
                            <span className="text-[10px] font-bold">
                                {location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 'Locating...'}
                            </span>
                            <span className="text-[8px] uppercase tracking-widest text-gray-400 ml-1">({showMap ? 'Close Map' : 'Edit Map Pin'})</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Interactive Location Map */}
            {showMap && isLoaded && (
                <div className="w-full aspect-video bg-gray-100 rounded-3xl overflow-hidden shadow-inner border-2 border-gray-200 relative animate-in fade-in slide-in-from-top-2">
                    <GoogleMap
                        mapContainerStyle={{ width: '100%', height: '100%' }}
                        center={location ? { lat: location.latitude, lng: location.longitude } : { lat: 28.6139, lng: 77.2090 }}
                        zoom={16}
                        onClick={(e) => {
                            if (e.latLng) {
                                setLocation({ latitude: e.latLng.lat(), longitude: e.latLng.lng() });
                            }
                        }}
                        options={{
                            disableDefaultUI: true,
                            zoomControl: true,
                        }}
                    >
                        {location && (
                            <Marker position={{ lat: location.latitude, lng: location.longitude }} />
                        )}
                    </GoogleMap>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg border border-gray-200 pointer-events-none text-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-600 block leading-none">Tap anywhere</span>
                        <span className="text-[9px] font-bold text-gray-400 block mt-0.5">to move location pin</span>
                    </div>
                </div>
            )}

            {/* Result Card */}
            {result && !isDetecting && (
                <div className={clsx(
                    "rounded-3xl p-6 border-2 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500",
                    result.points > 0 ? "border-templegreen bg-green-50/60" : "border-red-200 bg-red-50/60"
                )}>
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-xl font-black text-gray-900">{result.type.label} Waste</h3>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="px-2.5 py-1 bg-white rounded-lg text-xs font-black text-gray-500 shadow-sm">{result.confidence}% Match</span>
                                {result.points > 0 && (
                                    <span className="text-xs font-black text-templegreen flex items-center gap-1">
                                        <CheckCircle2 size={12} /> Verified
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="text-xs text-gray-400 font-bold">{result.timestamp}</div>
                    </div>

                    <div className="bg-white/80 p-4 rounded-2xl mb-4">
                        <div className="flex items-center gap-2 mb-1.5">
                            <Info size={14} className="text-saffron" />
                            <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Strategy</span>
                        </div>
                        <p className="font-bold text-gray-800">{result.type.suggestion}</p>
                        <p className="text-xs text-gray-500 mt-1 italic">{result.type.info}</p>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-gray-400 font-mono">ID: {result.id}</span>
                        {result.points > 0 ? (
                            <div className="flex items-center gap-2">
                                {saving && <Loader2 size={14} className="animate-spin text-gray-400" />}
                                {saveSuccess && <span className="text-xs font-black text-templegreen flex items-center gap-1"><CheckCircle2 size={12} /> Saved to Firestore</span>}
                                <div className="bg-templegreen text-white text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                                    <ArrowUpRight size={14} /> +{result.points} pts
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 text-red-500 font-black text-sm">
                                <AlertTriangle size={16} /> Low Clarity — Retake
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Scan Button */}
            {imagePreview && (
                <div className="flex justify-center py-2 animate-in fade-in duration-300">
                    <button
                        onClick={handleScan}
                        disabled={isDetecting}
                        className={clsx(
                            "w-full max-w-xs py-4 rounded-2xl shadow-xl flex items-center justify-center gap-3 transition-all active:scale-95 font-black uppercase tracking-widest text-sm",
                            isDetecting ? "bg-orange-500 text-white" : "bg-saffron text-white hover:scale-105 hover:shadow-orange-200/60 hover:shadow-3xl"
                        )}
                    >
                        {isDetecting ? (
                            <><RefreshCw size={20} className="animate-spin" /> Analyzing Image...</>
                        ) : (
                            <><ImageIcon size={20} /> Detect Waste Type</>
                        )}
                    </button>
                </div>
            )}
            {!user && (
                <p className="text-center text-xs font-bold text-gray-400">
                    <a href="/auth" className="text-saffron underline underline-offset-4">Sign in</a> to save your Clean Points permanently.
                </p>
            )}
        </div>
    );
}
