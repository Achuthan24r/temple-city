'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Trophy, LogOut, Loader2, Award, User, Star } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function ProfilePage() {
    const { user, loading, isDemo, logOut } = useAuth();
    const router = useRouter();

    const [profileData, setProfileData] = useState<any>(null);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/auth');
        }
    }, [user, loading, router]);

    useEffect(() => {
        async function fetchUserData() {
            if (!user) return;
            if (isDemo) {
                // In demo, user object itself has the points
                setProfileData({
                    name: (user as any).name || (user as any).displayName || 'Demo User',
                    email: user.email,
                    points: (user as any).points || 0,
                    age: (user as any).age || 'N/A',
                    role: (user as any).role || 'citizen'
                });
                setFetching(false);
                return;
            }

            // Real Firebase
            if ((user as any).uid) {
                try {
                    const docRef = doc(db, 'users', (user as any).uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        setProfileData(docSnap.data());
                    } else {
                        // Fallback
                        setProfileData({
                            name: (user as any).displayName || 'Citizen',
                            email: user.email,
                            points: 0,
                            role: 'citizen',
                        });
                    }
                } catch (err) {
                    console.error("Failed to fetch user data:", err);
                    setProfileData({
                        name: (user as any).displayName || 'Citizen',
                        email: user.email,
                        points: 0,
                        role: 'citizen',
                    });
                }
            }
            setFetching(false);
        }

        if (user && !loading) {
            fetchUserData();
        }
    }, [user, loading, isDemo]);

    const handleSignOut = async () => {
        await logOut();
        router.push('/');
    };

    if (loading || fetching) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-20">
                <Loader2 className="animate-spin text-saffron" size={40} />
            </div>
        );
    }

    if (!user) return null; // Wait for redirect

    return (
        <div className="bg-gray-50 min-h-screen pt-24 pb-32 flex justify-center px-6">
            <div className="w-full max-w-lg mt-8">

                {/* Header Section */}
                <div className="text-center mb-8">
                    <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 text-4xl shadow-inner border-4 border-white ${profileData?.role === 'industry' ? 'bg-green-100 text-templegreen' : 'bg-orange-100 text-saffron'}`}>
                        {profileData?.role === 'industry' ? <User size={40} /> /* Could use Factory but User is fine */ : <User size={40} />}
                    </div>
                    {profileData?.role && (
                        <div className="mb-3">
                            <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border ${profileData.role === 'industry' ? 'bg-green-50 text-templegreen border-green-100' : 'bg-orange-50 text-saffron border-orange-100'}`}>
                                {profileData.role}
                            </span>
                        </div>
                    )}
                    <h1 className="text-3xl font-black text-gray-900 leading-none mb-2">
                        {profileData?.name || 'Citizen'}
                    </h1>
                    <p className="text-sm font-bold text-gray-400">
                        {profileData?.email || 'N/A'}
                    </p>
                </div>

                {/* Points Card */}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl mb-6 flex flex-col items-center">
                    <div className="text-saffron mb-3">
                        <Trophy size={48} />
                    </div>
                    <h2 className="text-xs font-black uppercase tracking-[0.3em] text-gray-400 mb-2">Total Clean Points</h2>
                    <div className="text-6xl font-black text-gray-900 mb-4 tracking-tighter">
                        {profileData?.points || 0}
                    </div>
                    <p className="text-center text-sm font-bold text-gray-400 max-w-xs">
                        Keep scanning and verifying waste in TempleCity to earn more points!
                    </p>
                </div>

                {/* Badges / Stats wrapper */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-md flex flex-col items-center justify-center text-center">
                        <Star className="text-yellow-400 mb-2" size={24} />
                        <span className="text-[10px] font-black uppercase text-gray-400">Current Level</span>
                        <span className="text-lg font-black text-gray-900 mt-1">
                            {profileData?.points > 50 ? 'Eco Warrior' : profileData?.points > 20 ? 'Green Citizen' : 'Beginner'}
                        </span>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-md flex flex-col items-center justify-center text-center">
                        <Award className="text-templegreen mb-2" size={24} />
                        <span className="text-[10px] font-black uppercase text-gray-400">City Impact</span>
                        <span className="text-lg font-black text-gray-900 mt-1">Verified Member</span>
                    </div>
                </div>

                {/* Actions */}
                <button
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-gray-200 text-gray-500 font-bold hover:bg-gray-100 transition-colors cursor-pointer"
                >
                    <LogOut size={18} />
                    Sign Out
                </button>

            </div>
        </div>
    );
}
