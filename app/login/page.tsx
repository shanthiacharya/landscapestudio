'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { TreePine, Mail, Lock, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type Mode = 'password' | 'magic-link';

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  over_email_send_rate_limit: "Too many attempts — wait a few minutes and try again.",
  email_address_invalid: "That email couldn't be verified — check for typos, or try signing in if you already have an account.",
  user_already_registered: "An account already exists for this email — try signing in instead.",
  invalid_credentials: "Incorrect email or password.",
  email_not_confirmed: "Check your inbox and confirm your email before signing in. Didn't get it? Try again in a few minutes.",
};

function describeAuthError(err: unknown): string {
  const code = (err as { code?: string } | null)?.code;
  if (code && AUTH_ERROR_MESSAGES[code]) return AUTH_ERROR_MESSAGES[code];
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('magic-link');
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();

    if (!supabase) {
      setError('Sign-in is not configured yet — Supabase environment variables are missing.');
      setLoading(false);
      return;
    }

    try {
      if (mode === 'magic-link') {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: `${window.location.origin}/dashboard` },
        });
        if (otpError) throw otpError;
        setMagicLinkSent(true);
      } else if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/dashboard` },
        });
        if (signUpError) throw signUpError;
        // Create default profile on signup
        const { data: { user: newUser } } = await supabase.auth.getUser();
        if (newUser) {
          await supabase.from('user_profiles').insert({
            id: newUser.id,
            subscription_tier: 'free',
            projects_created_count: 0,
          });
          // Create default project
          await supabase.from('projects').insert({
            user_id: newUser.id,
            project_name: 'My First Yard',
            space_type: 'Backyard Patio',
          });
        }
        router.push('/dashboard');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push('/dashboard');
      }
    } catch (err) {
      setError(describeAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md space-y-6">
        <Link href="/" className="flex items-center justify-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <TreePine className="w-6 h-6 text-surface-container-low" />
          </div>
          <span className="font-serif-display text-2xl font-bold tracking-tight text-on-surface">
            Landscape<span className="text-primary">Studio</span>
          </span>
        </Link>

        <div className="bg-white border border-outline/20 rounded-3xl p-8 shadow-sm space-y-6">
          <div className="text-center space-y-1">
            <h1 className="font-serif-display text-2xl font-bold text-on-surface">
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="text-sm text-on-surface-variant">
              {isSignUp ? 'Save designs and pick up where you left off.' : 'Sign in to access your saved designs.'}
            </p>
          </div>

          {magicLinkSent ? (
            <div className="p-4 rounded-xl bg-tertiary-fixed/40 border border-tertiary/20 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-tertiary mx-auto" />
              <p className="text-sm font-semibold text-on-surface">Check your inbox</p>
              <p className="text-xs text-on-surface-variant">
                We sent a sign-in link to <strong>{email}</strong>.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1 p-1 bg-surface rounded-xl border border-outline/20">
                <button
                  type="button"
                  onClick={() => { setMode('magic-link'); setError(null); }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    mode === 'magic-link' ? 'bg-primary text-white shadow-2xs' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Magic Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('password'); setError(null); }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    mode === 'password' ? 'bg-primary text-white shadow-2xs' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Password</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface">Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setError(null); }}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-outline/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {mode === 'password' && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-on-surface">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setError(null); }}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-outline/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <p className="text-xs text-error bg-error-container/50 border border-error/20 rounded-lg p-2.5">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : mode === 'magic-link' ? (
                    <span>Send Magic Link</span>
                  ) : isSignUp ? (
                    <span>Create Account</span>
                  ) : (
                    <span>Sign In</span>
                  )}
                </button>
              </form>

              {mode === 'password' && (
                <button
                  type="button"
                  onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
                  className="w-full text-center text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                </button>
              )}
            </>
          )}
        </div>

        <Link href="/" className="block text-center text-xs text-on-surface-variant hover:text-primary transition-colors">
          ← Back to home
        </Link>
      </div>
    </div>
  );
}
