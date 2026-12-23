'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    confirmPasswordReset,
    verifyPasswordResetCode,
} from 'firebase/auth';
import {
    AlertCircle,
    ArrowLeft,
    Eye,
    EyeOff,
    Loader2,
    Lock,
} from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SuccessCheckmark from '@/components/ui/SuccessCheckmark';
import { auth } from '@/lib/firebase';
import {
    RESET_PASSWORD_MIN_LENGTH,
    extractAuthErrorCode,
    extractResetCodeParams,
    getResetCodeErrorMessage,
    isTerminalResetCodeError,
    isValidPasswordResetRequest,
    validateNewPassword,
} from '@/lib/passwordReset';

type ResetStatus = 'verifying' | 'ready' | 'invalid' | 'success';

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const { mode, oobCode } = extractResetCodeParams(searchParams);
    const hasValidParams = isValidPasswordResetRequest(mode, oobCode);

    const [status, setStatus] = useState<ResetStatus>(
        hasValidParams ? 'verifying' : 'invalid'
    );
    const [verificationError, setVerificationError] = useState(
        hasValidParams
            ? ''
            : 'This password reset link is missing required details or is invalid. Please request a new one.'
    );

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    useEffect(() => {
        if (!hasValidParams || !oobCode) {
            return;
        }

        let cancelled = false;

        async function validateCode(code: string) {
            try {
                await verifyPasswordResetCode(auth, code);
                if (!cancelled) {
                    setStatus('ready');
                    setVerificationError('');
                }
            } catch (err: unknown) {
                const authCode = extractAuthErrorCode(err);

                if (process.env.NODE_ENV === 'development') {
                    console.error(
                        '[Reset Password] Code verification error:',
                        authCode || 'unknown'
                    );
                }

                if (!cancelled) {
                    setStatus('invalid');
                    setVerificationError(getResetCodeErrorMessage(authCode));
                }
            }
        }

        validateCode(oobCode);

        return () => {
            cancelled = true;
        };
    }, [hasValidParams, oobCode]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (submitting || status !== 'ready' || !oobCode) {
            return;
        }

        setFormError('');

        const validationError = validateNewPassword(password, confirmPassword);
        if (validationError) {
            setFormError(validationError);
            return;
        }

        setSubmitting(true);

        try {
            await confirmPasswordReset(auth, oobCode, password);
            setPassword('');
            setConfirmPassword('');
            setStatus('success');
        } catch (err: unknown) {
            const authCode = extractAuthErrorCode(err);

            if (process.env.NODE_ENV === 'development') {
                console.error(
                    '[Reset Password] Confirm error:',
                    authCode || 'unknown'
                );
            }

            const message = getResetCodeErrorMessage(authCode);

            if (isTerminalResetCodeError(authCode)) {
                setStatus('invalid');
                setVerificationError(message);
                setPassword('');
                setConfirmPassword('');
            } else {
                setFormError(message);
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#FAF8F5]">
            <Navbar />

            <main className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
                <div className="w-full max-w-md">
                    {/* Brand Header */}
                    <div className="mb-8 text-center sm:mb-10">
                        <Link
                            href="/"
                            className="inline-block text-xs font-medium uppercase tracking-[0.4em] text-[#8E6F4E] transition hover:text-stone-900"
                            style={{ fontFamily: 'var(--font-playfair)' }}
                        >
                            PEARLVERA
                        </Link>

                        <h1
                            className="mt-3 text-3xl font-medium text-stone-900 sm:mt-4 sm:text-5xl"
                            style={{ fontFamily: 'var(--font-playfair)' }}
                        >
                            {status === 'success'
                                ? 'Password Updated'
                                : 'Set New Password'}
                        </h1>

                        {status === 'ready' && (
                            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-stone-600 sm:mt-4">
                                Your reset link has been verified. Choose a new
                                password for your Pearlvera account.
                            </p>
                        )}
                    </div>

                    {/* Card */}
                    <div className="rounded-[32px] border border-[#E6DACB]/80 bg-white p-6 shadow-sm sm:p-10">
                        {/* Verifying */}
                        {status === 'verifying' && (
                            <div
                                role="status"
                                aria-live="polite"
                                className="flex flex-col items-center justify-center py-10 text-center"
                            >
                                <Loader2
                                    size={28}
                                    aria-hidden="true"
                                    className="animate-spin text-[#A68A68]"
                                />
                                <p className="mt-4 text-sm text-stone-600">
                                    Verifying your password reset link...
                                </p>
                            </div>
                        )}

                        {/* Invalid / Expired */}
                        {status === 'invalid' && (
                            <div className="text-center">
                                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FAF4EC] text-[#8E6F4E]">
                                    <AlertCircle size={26} aria-hidden="true" />
                                </div>

                                <div
                                    role="alert"
                                    aria-live="polite"
                                    className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm leading-6 text-red-700"
                                >
                                    {verificationError}
                                </div>

                                <Link
                                    href="/forgot-password"
                                    className="btn-squeeze mt-6 inline-flex w-full items-center justify-center rounded-full bg-stone-900 py-4 text-sm font-medium text-white hover:bg-black"
                                >
                                    Request New Reset Link
                                </Link>

                                <div className="mt-5">
                                    <Link
                                        href="/login"
                                        className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-stone-700 underline underline-offset-4 transition hover:text-stone-950"
                                    >
                                        <ArrowLeft size={16} aria-hidden="true" />
                                        <span>Back to Sign In</span>
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Ready — Password Form */}
                        {status === 'ready' && (
                            <form
                                onSubmit={handleSubmit}
                                className="space-y-5"
                                noValidate
                            >
                                {/* New Password */}
                                <div>
                                    <label
                                        htmlFor="new-password"
                                        className="mb-2 block text-sm font-medium text-stone-800"
                                    >
                                        New Password
                                    </label>

                                    <div className="relative">
                                        <Lock
                                            size={18}
                                            aria-hidden="true"
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                                        />

                                        <input
                                            id="new-password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder={`Minimum ${RESET_PASSWORD_MIN_LENGTH} characters`}
                                            required
                                            minLength={RESET_PASSWORD_MIN_LENGTH}
                                            autoComplete="new-password"
                                            disabled={submitting}
                                            className="w-full rounded-2xl border border-stone-300 bg-white py-4 pl-11 pr-12 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-[#A68A68] focus:ring-1 focus:ring-[#C5A880] disabled:cursor-not-allowed disabled:opacity-60"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={
                                                showPassword
                                                    ? 'Hide new password'
                                                    : 'Show new password'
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

                                {/* Confirm Password */}
                                <div>
                                    <label
                                        htmlFor="confirm-new-password"
                                        className="mb-2 block text-sm font-medium text-stone-800"
                                    >
                                        Confirm New Password
                                    </label>

                                    <div className="relative">
                                        <Lock
                                            size={18}
                                            aria-hidden="true"
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                                        />

                                        <input
                                            id="confirm-new-password"
                                            name="confirmPassword"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            value={confirmPassword}
                                            onChange={(e) =>
                                                setConfirmPassword(e.target.value)
                                            }
                                            placeholder="Repeat your new password"
                                            required
                                            minLength={RESET_PASSWORD_MIN_LENGTH}
                                            autoComplete="new-password"
                                            disabled={submitting}
                                            className="w-full rounded-2xl border border-stone-300 bg-white py-4 pl-11 pr-12 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-[#A68A68] focus:ring-1 focus:ring-[#C5A880] disabled:cursor-not-allowed disabled:opacity-60"
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword((prev) => !prev)
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? 'Hide confirm password'
                                                    : 'Show confirm password'
                                            }
                                            className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition hover:text-stone-900"
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Form Error */}
                                {formError && (
                                    <div
                                        role="alert"
                                        aria-live="polite"
                                        className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                    >
                                        {formError}
                                    </div>
                                )}

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="btn-squeeze w-full rounded-full bg-stone-900 py-4 font-medium text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting
                                        ? 'Updating Password...'
                                        : 'Update Password'}
                                </button>
                            </form>
                        )}

                        {/* Success */}
                        {status === 'success' && (
                            <div
                                role="status"
                                aria-live="polite"
                                className="pv-success-pop text-center"
                            >
                                <div className="mx-auto mb-5 flex justify-center">
                                    <SuccessCheckmark size="md" />
                                </div>

                                <p className="text-sm leading-6 text-stone-600">
                                    Your password has been updated successfully.
                                    You can now sign in with your new password.
                                </p>

                                <Link
                                    href="/login"
                                    className="btn-squeeze mt-7 inline-flex w-full items-center justify-center rounded-full bg-stone-900 py-4 text-sm font-medium text-white hover:bg-black"
                                >
                                    Sign In to Your Account
                                </Link>
                            </div>
                        )}
                    </div>

                    <p className="mt-6 text-center text-xs text-stone-500">
                        Your account information is securely protected.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5]">
                    <div
                        role="status"
                        aria-live="polite"
                        className="flex flex-col items-center gap-4 text-stone-500"
                    >
                        <Loader2
                            size={28}
                            aria-hidden="true"
                            className="animate-spin text-[#A68A68]"
                        />
                        <p className="text-sm">Loading...</p>
                    </div>
                </div>
            }
        >
            <ResetPasswordContent />
        </Suspense>
    );
}
