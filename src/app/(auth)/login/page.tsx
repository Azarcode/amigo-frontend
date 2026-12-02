'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  GraduationCap,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import { SectorType } from '@/features/auth/types/auth.types';

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const router = useRouter();

  const [selectedSector, setSelectedSector] = useState<SectorType>('EDUCATION');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      if (login) {
        await login({ email, password }, selectedSector);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid credentials. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6 bg-slate-50">
      <div className="w-full max-w-[440px] space-y-7">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/amigoslogo.png"
              alt="Amigos Logo"
              className="h-16 w-auto max-w-[260px] object-contain drop-shadow-xs"
            />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Amigos CRM
            </h1>
            <p className="text-xs text-rose-600 mt-1 font-semibold tracking-wide uppercase">
              Education & Job Recruitment Platform
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-8 sm:p-10 shadow-xl shadow-slate-200/60">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Welcome back
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Select your sector and enter credentials to continue
            </p>
          </div>

          {/* Sector Selection (Pre-Login) */}
          {/* <div className="mb-6">
            <label className="text-xs font-semibold text-slate-700 block mb-2">
              Select Sector
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedSector('EDUCATION')}
                className={`flex flex-col items-start p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedSector === 'EDUCATION'
                    ? 'border-rose-600 bg-rose-50/70 text-rose-900 shadow-xs ring-1 ring-rose-500'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <GraduationCap className={`h-5 w-5 ${selectedSector === 'EDUCATION' ? 'text-rose-600' : 'text-slate-500'}`} />
                  {selectedSector === 'EDUCATION' && (
                    <CheckCircle2 className="h-4 w-4 text-rose-600" />
                  )}
                </div>
                <span className="text-xs font-bold leading-tight">Education</span>
                <span className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">Consultancy CRM</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedSector('JOBS')}
                className={`flex flex-col items-start p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedSector === 'JOBS'
                    ? 'border-rose-600 bg-rose-50/70 text-rose-900 shadow-xs ring-1 ring-rose-500'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <Briefcase className={`h-5 w-5 ${selectedSector === 'JOBS' ? 'text-rose-600' : 'text-slate-500'}`} />
                  {selectedSector === 'JOBS' && (
                    <CheckCircle2 className="h-4 w-4 text-rose-600" />
                  )}
                </div>
                <span className="text-xs font-bold leading-tight">Job Recruitment</span>
                <span className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">Placement CRM</span>
              </button>
            </div>
          </div> */}

          {error && (
            <div className="mb-5 rounded-xl bg-rose-50 p-3.5 text-xs text-rose-600 border border-rose-200 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Email address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-all shadow-2xs"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-11 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-all shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white shadow-md shadow-rose-600/20 hover:bg-rose-700 active:bg-rose-800 disabled:opacity-50 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>Sign In to CRM</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
