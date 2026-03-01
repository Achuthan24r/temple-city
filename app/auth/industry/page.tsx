'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ArrowRight, Loader2, AlertCircle, CheckCircle2, Eye, EyeOff, Factory, Shield, Tag } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';

export default function IndustryAuthPage() {
    const router = useRouter();
    const { user, loading: authLoading, signUp, logIn, isDemo } = useAuth();

    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({ companyName: '', email: '', regNumber: '', password: '' });

    // Redirect if already logged in
    useEffect(() => {
        if (!authLoading && user) {
            router.push('/dashboard');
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
        if (!isLogin && !form.companyName.trim()) {
            setError('Please enter your company name.');
            return;
        }
        if (!isLogin && form.companyName.trim().length < 2) {
            setError('Company name must be at least 2 characters.');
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
                // We map companyName to 'name' and regNumber to 'age' in the auth function
                await signUp(form.email, form.password, form.companyName, form.regNumber, 'industry');
                setSuccess('Industry account created! Welcome to TempleCity 🏙️');
            }
            // Industry users might go straight to dashboard
            setTimeout(() => router.push('/dashboard'), 1000);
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
        setForm({ companyName: '', email: '', regNumber: '', password: '' });
    };

    if (authLoading) return null;

    return (
        <div className="bg-gray-50 min-h-screen pt-24 pb-32 flex items-start justify-center px-6">
            <div className="w-full max-w-md mt-8">

                <Link href="/auth" className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-templegreen transition-colors mb-6 uppercase tracking-widest">
                    &larr; Back to roles
                </Link>

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-templegreen mb-4 text-2xl shadow-inner">
                        <Factory size={28} />
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 leading-none mb-2">
                        {isLogin ? 'Industry Portal.' : 'Register Business.'}
                    </h1>
                    <p className="text-sm font-bold text-gray-400">
                        {isLogin
                            ? 'Sign in to access corporate waste management.'
                            : 'Set up your business for city waste collection.'}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl border-t-4 border-t-templegreen">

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
                                icon={<Factory size={14} />}
                                label="Company Name"
                                type="text"
                                placeholder="Acme Logistics Ltd"
                                value={form.companyName}
                                onChange={update('companyName')}
                                activeColor="text-templegreen"
                                required
                            />
                        )}

                        <Field
                            icon={<Mail size={14} />}
                            label="Work Email"
                            type="email"
                            placeholder="admin@acme.com"
                            value={form.email}
                            onChange={update('email')}
                            activeColor="text-templegreen"
                            required
                        />

                        {!isLogin && (
                            <Field
                                icon={<Tag size={14} />}
                                label="Registration / Tax ID"
                                type="text"
                                placeholder="TN-2930192A"
                                value={form.regNumber}
                                onChange={update('regNumber')}
                                activeColor="text-templegreen"
                            />
                        )}

                        {/* Password with show/hide */}
                        <div>
                            <label className="label-text flex items-center gap-2 mb-1.5">
                                <span className="text-templegreen"><Lock size={14} /></span> Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="6+ characters"
                                    value={form.password}
                                    onChange={update('password')}
                                    className="input-field pr-12 focus:border-templegreen focus:ring-green-100"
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
                            className="w-full py-4 text-sm mt-2 font-black uppercase tracking-widest text-white rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 group bg-templegreen hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            {loading ? (
                                <><Loader2 size={18} className="animate-spin" /> {isLogin ? 'Signing in...' : 'Registering...'}</>
                            ) : (
                                <>{isLogin ? 'Sign In as Industry' : 'Register Industry'} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-gray-50 text-center">
                        <p className="text-xs font-bold text-gray-400">
                            {isLogin ? "Need a corporate account?" : "Already registered?"}
                            <button
                                onClick={switchMode}
                                className="ml-2 text-templegreen font-black hover:underline underline-offset-4 transition-all"
                            >
                                {isLogin ? 'Register Business' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

const Field = ({ icon, label, type, placeholder, value, onChange, required, activeColor = 'text-saffron' }: any) => (
    <div>
        <label className="label-text flex items-center gap-2 mb-1.5">
            <span className={activeColor}>{icon}</span> {label}
        </label>
        <input
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className={`input-field focus:border-${activeColor.includes('green') ? 'templegreen' : 'saffron'} focus:ring-${activeColor.includes('green') ? 'green-100' : 'orange-100'}`}
            required={required}
        />
    </div>
);
