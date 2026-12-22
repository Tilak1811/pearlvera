'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { ArrowLeft, Mail } from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SuccessCheckmark from '@/components/ui/SuccessCheckmark';
import { auth } from '@/lib/firebase';
import { SITE_URL } from '@/lib/constants';
import {
    PASSWORD_RESET_COOLDOWN_SECONDS,
    PASSWORD_RESET_SUCCESS_MESSAGE,
    buildPasswordResetActionCodeSettings,
    extractAuthErrorCode,
    getPasswordResetErrorMessage,
    getRemainingCooldownSeconds,
    isValidResetEmail,
} from '@/lib/passwordReset';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [cooldownUntilMs, setCooldownUntilMs] = useState<number>(0);
    const [nowMs, setNowMs] = useState<number>(0);

    const cooldownSeconds = getRemainingCooldownSeconds(
        cooldownUntilMs,
        nowMs
    );

    useEffect(() => {
        if (cooldownUntilMs <= 0) {
            return;
        }

        const intervalId = window.setInterval(() => {
            const current = Date.now();
            setNowMs(current);
            if (current >= cooldownUntilMs) {
                setCooldownUntilMs(0);
            }
        }, 1000);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [cooldownUntilMs]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (loading || cooldownSeconds > 0) {
            return;
        }

        setError('');
        setSuccessMessage('');

        const trimmedEmail = email.trim();

        if (!isValidResetEmail(trimmedEmail)) {
            setError('Please enter a valid email address.');
            return;
        }

        setLoading(true);

        try {
            const actionCodeSettings =
                buildPasswordResetActionCodeSettings(SITE_URL);

            await sendPasswordResetEmail(
                auth,
                trimmedEmail,
                actionCodeSettings
            );

            const now = Date.now();
            setNowMs(now);
            setCooldownUntilMs(
                now + PASSWORD_RESET_COOLDOWN_SECONDS * 1000
            );
            setSuccessMessage(PASSWORD_RESET_SUCCESS_MESSAGE);
        } catch (err: unknown) {
            const authCode = extractAuthErrorCode(err);

            if (process.env.NODE_ENV === 'development') {
                console.error(
                    '[Forgot Password] Firebase error code:',
                    authCode || 'unknown'
                );
            }

            setError(getPasswordResetErrorMessage(authCode));
        } finally {
            setLoading(false);
        }
    }

    const isDisabled = loading || cooldownSeconds > 0;

    return (
        <div className="min-h-screen bg-[#FAF8F5]">
            <Navbar />

            <main className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
                <div className="w-full max-w-md">
                    {/* Header */}
                    <div className="mb-8 text-center sm:mb-10">
                        <p className="text-xs font-medium uppercase tracking-[0.35em] text-[#8E6F4E]">
                            Account Recovery
                        </p>

                        <h1
                            className="mt-3 text-3xl font-medium text-stone-900 sm:mt-4 sm:text-5xl"
                            style={{ fontFamily: 'var(--font-playfair)' }}
                        >
                            Reset Password
                        </h1>

                        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-stone-600 sm:mt-4">
                            Enter the email address associated with your
                            Pearlvera account and we&apos;ll send you a link to
                            reset your password.
                        </p>
                    </div>

                    {/* Card */}
                    <div className="rounded-[32px] border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                            noValidate
                        >
                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="reset-email"
                                    className="mb-2 block text-sm font-medium text-stone-800"
                                >
                                    Email Address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        aria-hidden="true"
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                                    />

                                    <input
                                        id="reset-email"
                                        name="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        required
                                        autoComplete="email"
                                        disabled={loading}
                                        className="w-full rounded-2xl border border-stone-300 bg-white py-4 pl-11 pr-4 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-[#A68A68] focus:ring-1 focus:ring-[#C5A880] disabled:cursor-not-allowed disabled:opacity-60"
                                    />
                                </div>
                            </div>

                            {/* Success */}
                            {successMessage && (
                                <div
                                    role="status"
                                    aria-live="polite"
                                    className="pv-success-pop flex items-start gap-2.5 rounded-2xl border border-[#C5A880]/50 bg-[#FAF4EC] px-4 py-3 text-sm text-stone-800"
                                >
                                    <SuccessCheckmark size="sm" className="mt-0.5" />
                                    <span>{successMessage}</span>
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

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isDisabled}
                                className="btn-squeeze w-full rounded-full bg-stone-900 py-4 font-medium text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? 'Sending Reset Link...'
                                    : cooldownSeconds > 0
                                      ? `Resend Available in ${cooldownSeconds}s`
                                      : 'Send Reset Link'}
                            </button>
                        </form>

                        {/* Back to Login */}
                        <div className="mt-6 text-center">
                            <Link
                                href="/login"
                                className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-stone-700 underline underline-offset-4 transition hover:text-stone-950"
                            >
                                <ArrowLeft size={16} aria-hidden="true" />
                                <span>Back to Sign In</span>
                            </Link>
                        </div>
                    </div>

                    <p className="mt-6 text-center text-xs text-stone-500">
                        For your security, we never confirm whether an email
                        address is registered.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
}
