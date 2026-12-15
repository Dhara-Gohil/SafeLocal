import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import type { UserRole } from '../../types/domain';

export function LoginPage() {
  const { signInDemo, signInFirebase, isFirebaseMode } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'email' | 'otp-sim'>('email');
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('Priya Nair');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('traveller');
  const [otpCode, setOtpCode] = useState('123456');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'email' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'otp-sim' && otpCode.trim() !== '123456') {
      setError('Test-only OTP simulation expects code 123456.');
      return;
    }

    if (isFirebaseMode && mode === 'email') {
      try {
        setSubmitting(true);
        await signInFirebase({ email: email.trim(), password, name, isRegister });
        navigate('/');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Authentication failed.';
        setError(msg.replace('Firebase: ', ''));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    signInDemo({ email, name, role });
    if (role === 'traveller') navigate('/');
    if (role === 'host') navigate('/host/apply');
    if (role === 'admin') navigate('/admin/verification');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-surface-lowest border border-outline-variant rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-1.5 text-label-sm text-primary bg-primary-tint px-3 py-1 rounded-full self-start">
            <ShieldCheck className="w-4 h-4" /> Women-first solo travel platform
          </span>
          <h1 className="font-headline text-headline-md text-primary">
            {isFirebaseMode && isRegister ? 'Create SafeLocal Account' : 'Sign in to SafeLocal'}
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Explore like a local, with a local looking out for you.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-surface-low border border-outline-variant">
          <button
            type="button"
            onClick={() => { setMode('email'); setError(''); }}
            className={`py-2 rounded-md text-label-md transition-colors ${
              mode === 'email' ? 'bg-surface-lowest text-primary shadow-sm' : 'text-on-surface-variant'
            }`}
          >
            Email &amp; Password
          </button>
          <button
            type="button"
            onClick={() => { setMode('otp-sim'); setError(''); }}
            className={`py-2 rounded-md text-label-md transition-colors ${
              mode === 'otp-sim' ? 'bg-surface-lowest text-primary shadow-sm' : 'text-on-surface-variant'
            }`}
          >
            OTP UI Simulation
          </button>
        </div>

        {isFirebaseMode && mode === 'email' && (
          <div className="flex items-center justify-between text-body-md bg-surface-low rounded-lg px-3 py-2">
            <span className="text-on-surface-variant">
              {isRegister ? 'Already have an account?' : 'New to SafeLocal?'}
            </span>
            <button
              type="button"
              onClick={() => { setIsRegister((v) => !v); setError(''); }}
              className="text-label-md text-primary underline"
            >
              {isRegister ? 'Sign in instead' : 'Create account'}
            </button>
          </div>
        )}

        {mode === 'otp-sim' && (
          <div className="rounded-lg bg-warning-container text-on-warning-container px-3 py-2 text-body-md">
            <strong>Test-only UI simulation:</strong> Not real SMS verification. Use code{' '}
            <span className="font-mono font-semibold">123456</span>.
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-sos-container text-on-sos-container px-3 py-2.5 text-body-md flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {(!isFirebaseMode || isRegister || mode === 'otp-sim') && (
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-on-surface">Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2.5 text-body-md focus:outline-none focus:border-primary"
                required
              />
            </label>
          )}

          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">Email Address</span>
            <div className="relative">
              <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-outline-variant bg-surface-lowest pl-9 pr-3 py-2.5 text-body-md focus:outline-none focus:border-primary"
                required
              />
            </div>
          </label>

          {mode === 'email' ? (
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-on-surface">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2.5 text-body-md focus:outline-none focus:border-primary"
                required
              />
            </label>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-label-md text-on-surface">Simulated 6-Digit OTP</span>
                <button
                  type="button"
                  onClick={() => setOtpSent(true)}
                  className="text-label-sm text-primary underline"
                >
                  {otpSent ? 'Resend demo code' : 'Send demo code'}
                </button>
              </div>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2.5 font-mono text-body-md tracking-widest focus:outline-none focus:border-primary"
              />
            </div>
          )}

          {(!isFirebaseMode || mode === 'otp-sim') && (
            <div className="flex flex-col gap-2">
              <span className="text-label-md text-on-surface">Continue as</span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'traveller', label: 'Traveller' },
                    { id: 'host', label: 'Guardian-Host' },
                    { id: 'admin', label: 'Admin Demo' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`py-2 px-2 rounded-lg border text-label-sm transition-colors ${
                      role === item.id
                        ? 'border-primary bg-primary-tint text-primary'
                        : 'border-outline-variant bg-surface-lowest text-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full py-3 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {submitting
                ? 'Please wait...'
                : isFirebaseMode && isRegister && mode === 'email'
                ? 'Create Account'
                : 'Continue to SafeLocal'}
            </span>
          </button>
        </form>

        <p className="text-label-sm text-on-surface-variant text-center">
          By continuing, you agree to SafeLocal&apos;s{' '}
          <span className="underline text-primary">Terms of Use</span> and{' '}
          <span className="underline text-primary">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}
