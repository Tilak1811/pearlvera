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
