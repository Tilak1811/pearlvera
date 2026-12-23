export const PASSWORD_RESET_COOLDOWN_SECONDS = 60;

export const PASSWORD_RESET_SUCCESS_MESSAGE =
    'If an account exists for that email, a password reset link has been sent. Please check your inbox and spam folder.';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidResetEmail(email: string): boolean {
    const trimmed = email.trim();
    return trimmed.length > 0 && EMAIL_PATTERN.test(trimmed);
}

export function buildPasswordResetActionCodeSettings(siteUrl: string): {
    url: string;
    handleCodeInApp: false;
} {
    const normalized = siteUrl.trim().replace(/\/+$/, '');
    return {
        url: `${normalized}/login`,
        handleCodeInApp: false,
    };
}

export function extractAuthErrorCode(error: unknown): string {
    if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error
    ) {
        return String((error as { code?: unknown }).code ?? '');
    }

    return '';
}

export function getPasswordResetErrorMessage(authCode: string): string {
    switch (authCode) {
        case 'auth/invalid-email':
            return 'Please enter a valid email address.';

        case 'auth/too-many-requests':
            return 'Too many attempts. Please wait a few minutes and try again.';

        case 'auth/network-request-failed':
            return 'Network error. Please check your connection and try again.';

        case 'auth/unauthorized-continue-uri':
        case 'auth/invalid-continue-uri':
            return 'Password reset is temporarily unavailable. Please try again later.';

        default:
            return 'Unable to send password reset email. Please try again.';
    }
}

export function getRemainingCooldownSeconds(
    cooldownUntilMs: number,
    nowMs: number
): number {
    if (cooldownUntilMs <= nowMs) {
        return 0;
    }

    return Math.ceil((cooldownUntilMs - nowMs) / 1000);
}

export const RESET_PASSWORD_MIN_LENGTH = 6;

export function extractResetCodeParams(searchParams: {
    get: (name: string) => string | null;
}): { mode: string | null; oobCode: string | null } {
    const rawMode = searchParams.get('mode')?.trim() ?? '';
    const rawCode = searchParams.get('oobCode')?.trim() ?? '';

    return {
        mode: rawMode || null,
        oobCode: rawCode || null,
    };
}

export function isValidPasswordResetRequest(
    mode: string | null,
    oobCode: string | null
): boolean {
    if (!oobCode || oobCode.trim().length === 0) {
        return false;
    }

    if (mode !== null && mode !== 'resetPassword') {
        return false;
    }

    return true;
}

export function validateNewPassword(
    password: string,
    confirmPassword: string
): string | null {
    if (password.length < RESET_PASSWORD_MIN_LENGTH) {
        return `Password must contain at least ${RESET_PASSWORD_MIN_LENGTH} characters.`;
    }

    if (password !== confirmPassword) {
        return 'Passwords do not match.';
    }

    return null;
}

export function getResetCodeErrorMessage(authCode: string): string {
    switch (authCode) {
        case 'auth/expired-action-code':
            return 'This password reset link has expired. Please request a new one.';

        case 'auth/invalid-action-code':
            return 'This password reset link is invalid or has already been used. Please request a new one.';

        case 'auth/user-disabled':
            return 'This account has been disabled. Please contact support for assistance.';

        case 'auth/user-not-found':
            return 'This password reset link is no longer valid. Please request a new one.';

        case 'auth/weak-password':
            return 'Please choose a stronger password.';

        case 'auth/network-request-failed':
            return 'Network error. Please check your connection and try again.';

        case 'auth/too-many-requests':
            return 'Too many attempts. Please wait a few minutes and try again.';

        default:
            return 'Unable to reset your password. Please request a new reset link and try again.';
    }
}

export function isTerminalResetCodeError(authCode: string): boolean {
    return (
        authCode === 'auth/expired-action-code' ||
        authCode === 'auth/invalid-action-code' ||
        authCode === 'auth/user-disabled' ||
        authCode === 'auth/user-not-found'
    );
}

