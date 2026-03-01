'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Calendar, Lock, ArrowRight, Loader2, AlertCircle, CheckCircle2, Eye, EyeOff, Shield, Home } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';

export default function CitizenAuthPage() {
    const router = useRouter();
    const { user, loading: authLoading, signUp, logIn, isDemo } = useAuth();

    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({ name: '', email: '', age: '', password: '' });

    // Redirect if already logged in
    useEffect(() => {
        if (!authLoading && user) {
            router.push('/citizen');
        }
    }, [user, authLoading, router]);

    const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm(prev => ({ ...prev, [field]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Basic validation
        if (!form.email || !form.password) {
            setError('Please fill in all required fields.');
            return;
        }
        if (!isLogin && !form.name.trim()) {
            setError('Please enter your full name.');
            return;
        }
        if (!isLogin && form.name.trim().length < 2) {
            setError('Name must be at least 2 characters.');
            return;
        }
        if (form.password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        setLoading(true);
        try {
            if (isLogin) {
                await logIn(form.email, form.password);
                setSuccess('Welcome back! Redirecting...');
            } else {
                await signUp(form.email, form.password, form.name, form.age, 'citizen');
                setSuccess('Account created! Welcome to TempleCity 🏙️');
            }
            setTimeout(() => router.push('/citizen'), 1000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setIsLogin(!isLogin);
        setError('');
        setSuccess('');
        setForm({ name: '', email: '', age: '', password: '' });
    };

    if (authLoading) return null;

    return (
        <div className="bg-gray-50 min-h-screen pt-24 pb-32 flex items-start justify-center px-6">
            <div className="w-full max-w-md mt-8">

                <Link href="/auth" className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-saffron transition-colors mb-6 uppercase tracking-widest">
                    &larr; Back to roles
                </Link>

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 text-saffron mb-4 text-2xl shadow-inner">
                        <Home size={28} />
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 leading-none mb-2">
                        {isLogin ? 'Citizen Login.' : 'Join as Citizen.'}
                    </h1>
                    <p className="text-sm font-bold text-gray-400">
                        {isLogin
                            ? 'Sign in to track your reports and Clean Points.'
                            : 'Create an account to start reporting city waste.'}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl border-t-4 border-t-saffron">

                    {/* Error / Success Messages */}
                    {error && (
                        <div className="mb-5 flex items-start gap-3 bg-red-50 border border-red-100 rounded-2xl p-4">
                            <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                            <p className="text-sm font-bold text-red-600">{error}</p>
                        </div>
                    )}
                    {success && (
                        <div className="mb-5 flex items-start gap-3 bg-green-50 border border-green-100 rounded-2xl p-4">
                            <CheckCircle2 size={16} className="text-templegreen flex-shrink-0 mt-0.5" />
                            <p className="text-sm font-bold text-templegreen">{success}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        {!isLogin && (
                            <Field
                                icon={<User size={14} />}
                                label="Full Name"
                                type="text"
                                placeholder="Jane Smith"
                                value={form.name}
                                onChange={update('name')}
                                required
                            />
                        )}

                        <Field
                            icon={<Mail size={14} />}
                            label="Email Address"
                            type="email"
                            placeholder="jane@templecity.in"
                            value={form.email}
                            onChange={update('email')}
                            required
                        />

                        {!isLogin && (
                            <Field
                                icon={<Calendar size={14} />}
                                label="Age"
                                type="number"
                                placeholder="24"
                                value={form.age}
                                onChange={update('age')}
                            />
                        )}

                        {/* Password with show/hide */}
                        <div>
                            <label className="label-text flex items-center gap-2 mb-1.5">
                                <span className="text-saffron"><Lock size={14} /></span> Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="6+ characters"
                                    value={form.password}
                                    onChange={update('password')}
                                    className="input-field pr-12"
                                    required
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-saffron w-full py-4 text-sm mt-2 group disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            {loading ? (
                                <><Loader2 size={18} className="animate-spin" /> {isLogin ? 'Signing in...' : 'Creating account...'}</>
                            ) : (
                                <>{isLogin ? 'Sign In' : 'Create Account'} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-gray-50 text-center">
                        <p className="text-xs font-bold text-gray-400">
                            {isLogin ? "Don't have an account?" : "Already have an account?"}
                            <button
                                onClick={switchMode}
                                className="ml-2 text-saffron font-black hover:underline underline-offset-4 transition-all"
                            >
                                {isLogin ? 'Sign Up Free' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

const Field = ({ icon, label, type, placeholder, value, onChange, required }: any) => (
    <div>
        <label className="label-text flex items-center gap-2 mb-1.5">
            <span className="text-saffron">{icon}</span> {label}
        </label>
        <input
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className="input-field"
            required={required}
        />
    </div>
);
