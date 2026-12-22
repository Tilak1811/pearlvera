'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { sendPasswordResetEmail } from 'firebase/auth';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { auth } from '@/lib/firebase';
import SuccessCheckmark from '@/components/ui/SuccessCheckmark';

export default function LoginPage() {
    const router = useRouter();

    const { login, loginWithGoogle } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] =
        useState(false);
    const [resetLoading, setResetLoading] =
        useState(false);

    const [error, setError] = useState('');
    const [resetMessage, setResetMessage] = useState('');

    async function handleLogin(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError('');
        setResetMessage('');
        setLoading(true);

        try {
            await login(email.trim(), password);

            router.push('/');

        } catch (error: unknown) {

            const authCode =
                typeof error === 'object' &&
                error !== null &&
                'code' in error
                    ? String((error as { code?: unknown }).code ?? '')
                    : '';

            switch (authCode) {
                case 'auth/invalid-credential':
                    setError(
                        'Incorrect email or password.'
                    );
                    break;

                case 'auth/user-not-found':
                    setError(
                        'No account found with this email.'
                    );
                    break;

                case 'auth/wrong-password':
                    setError(
                        'Incorrect password.'
                    );
                    break;

                case 'auth/invalid-email':
                    setError(
                        'Please enter a valid email address.'
                    );
                    break;

                case 'auth/too-many-requests':
                    setError(
                        'Too many attempts. Please try again later.'
                    );
                    break;

                default:
                    setError(
                        'Unable to sign in. Please try again.'
                    );
            }

        } finally {
            setLoading(false);
        }
    }

    async function handleForgotPassword() {
        setError('');
        setResetMessage('');

        const trimmedEmail = email.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            setError(
                'Please enter a valid email address first to reset your password.'
            );
            return;
        }

        setResetLoading(true);

        try {
            await sendPasswordResetEmail(auth, trimmedEmail);
            setResetMessage(
                'If an account exists for that email, a password reset link has been sent.'
            );
        } catch (error: unknown) {
            const authCode =
                typeof error === 'object' &&
                error !== null &&
                'code' in error
                    ? String((error as { code?: unknown }).code ?? '')
                    : '';

            switch (authCode) {
                case 'auth/invalid-email':
                    setError('Please enter a valid email address.');
                    break;
                case 'auth/too-many-requests':
                    setError('Too many attempts. Please try again later.');
                    break;
                default:
                    setError(
                        'Unable to send password reset email. Please try again.'
                    );
            }
        } finally {
            setResetLoading(false);
        }
    }

    async function handleGoogleLogin() {

        setError('');
        setResetMessage('');
        setGoogleLoading(true);

        try {

            await loginWithGoogle();

            router.push('/');

        } catch (error: unknown) {

            const authCode =
                typeof error === 'object' &&
                error !== null &&
                'code' in error
                    ? String((error as { code?: unknown }).code ?? '')
                    : '';

            switch (authCode) {
                case 'auth/popup-closed-by-user':
                    setError(
                        'Google sign-in was cancelled.'
                    );
                    break;

                case 'auth/popup-blocked':
                    setError(
                        'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.'
                    );
                    break;

                case 'auth/cancelled-popup-request':
                    setError(
                        'A sign-in window is already open. Please complete or close it and try again.'
                    );
                    break;

                case 'auth/unauthorized-domain':
                    setError(
                        'Google sign-in is not authorized for this domain. Please try again later or use email and password.'
                    );
                    break;

                default:
                    setError(
                        'Unable to sign in with Google.'
                    );
            }

        } finally {
            setGoogleLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#FAF8F5]">

            <Navbar />

            <main className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-10 sm:px-6 sm:py-16">

                <div className="w-full max-w-md">

                    {/* Header */}

                    <div className="mb-8 text-center sm:mb-10">

                        <p className="text-xs font-medium uppercase tracking-[0.35em] text-stone-500">
                            Welcome Back
                        </p>

                        <h1
                            className="mt-3 text-3xl font-medium text-stone-900 sm:mt-4 sm:text-5xl"
                            style={{
                                fontFamily:
                                    'var(--font-playfair)',
                            }}
                        >
                            Sign In
                        </h1>

                        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-stone-600 sm:mt-4">
                            Sign in to your Pearlvera account
                            and continue your journey.
                        </p>

                    </div>

                    {/* Card */}

                    <div className="rounded-[32px] border border-stone-200 bg-white p-6 shadow-sm sm:p-10">

                        <form
                            onSubmit={handleLogin}
                            className="space-y-5"
                        >

                            {/* Email */}

                            <div>

                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-medium text-stone-800"
                                >
                                    Email Address
                                </label>

                                <div className="relative">

                                    <Mail
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                                    />

                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(
                                                e.target.value
                                            )
                                        }
                                        placeholder="you@example.com"
                                        required
                                        autoComplete="email"
                                        className="w-full rounded-2xl border border-stone-300 bg-white py-4 pl-11 pr-4 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                                    />

                                </div>

                            </div>

                            {/* Password */}

                            <div>

                                <div className="mb-2 flex items-center justify-between">

                                    <label
                                        htmlFor="password"
                                        className="block text-sm font-medium text-stone-800"
                                    >
                                        Password
                                    </label>

                                    <button
                                        type="button"
                                        onClick={handleForgotPassword}
                                        disabled={resetLoading}
                                        className="inline-flex min-h-11 items-center px-2 -mr-2 text-xs text-stone-500 transition hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {resetLoading
                                            ? 'Sending reset link...'
                                            : 'Forgot password?'}
                                    </button>

                                </div>

                                <div className="relative">

                                    <Lock
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                                    />

                                    <input
                                        id="password"
                                        type={
                                            showPassword
                                                ? 'text'
                                                : 'password'
                                        }
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter your password"
                                        required
                                        autoComplete="current-password"
                                        className="w-full rounded-2xl border border-stone-300 bg-white py-4 pl-11 pr-12 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                (value) =>
                                                    !value
                                            )
                                        }
                                        aria-label={
                                            showPassword
                                                ? 'Hide password'
                                                : 'Show password'
                                        }
                                        className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition hover:text-stone-900"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>

                                </div>

                            </div>

                            {/* Success */}

                            {resetMessage && (

                                <div
                                    role="status"
                                    aria-live="polite"
                                    className="pv-success-pop flex items-start gap-2.5 rounded-2xl border border-[#C5A880]/50 bg-[#FAF4EC] px-4 py-3 text-sm text-stone-800"
                                >
                                    <SuccessCheckmark size="sm" className="mt-0.5" />
                                    <span>{resetMessage}</span>
                                </div>

                            )}

                            {/* Error */}

                            {error && (

                                <div
                                    role="alert"
                                    aria-live="polite"
                                    className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {error}
                                </div>

                            )}

                            {/* Login */}

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-squeeze w-full rounded-full bg-stone-900 py-4 font-medium text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? 'Signing In...'
                                    : 'Sign In'}
                            </button>

                        </form>

                        {/* Divider */}

                        <div className="my-7 flex items-center gap-4">

                            <div className="h-px flex-1 bg-stone-200" />

                            <span className="text-xs uppercase tracking-[0.2em] text-stone-400">
                                Or
                            </span>

                            <div className="h-px flex-1 bg-stone-200" />

                        </div>

                        {/* Google */}

                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={googleLoading}
                            className="btn-squeeze flex w-full items-center justify-center gap-3 rounded-full border border-stone-300 bg-white py-4 font-medium text-stone-800 hover:border-stone-900 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >

                            <span className="flex h-5 w-5 items-center justify-center text-sm font-bold">
                                G
                            </span>

                            {googleLoading
                                ? 'Connecting...'
                                : 'Continue with Google'}

                        </button>

                        {/* Signup */}

                        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-1 text-center text-sm text-stone-600">

                            Don&apos;t have an account?{' '}

                            <Link
                                href="/signup"
                                className="inline-flex min-h-11 items-center px-1 font-medium text-stone-900 underline underline-offset-4 transition hover:text-stone-600"
                            >
                                Create one
                            </Link>

                        </p>

                    </div>

                    {/* Security note */}

                    <p className="mt-6 text-center text-xs text-stone-500">
                        Your account information is securely
                        protected.
                    </p>

                </div>

            </main>

            <Footer />

        </div>
    );
}