import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
    PASSWORD_RESET_COOLDOWN_SECONDS,
    PASSWORD_RESET_SUCCESS_MESSAGE,
    buildPasswordResetActionCodeSettings,
    extractAuthErrorCode,
    getPasswordResetErrorMessage,
    getRemainingCooldownSeconds,
    isValidResetEmail,
} from '../lib/passwordReset.ts';

describe('Forgot Password helpers (lib/passwordReset.ts)', () => {
    it('validates email format properly', () => {
        assert.equal(isValidResetEmail('customer@pearlvera.com'), true);
        assert.equal(isValidResetEmail('  user+tag@example.co.in  '), true);
        assert.equal(isValidResetEmail(''), false);
        assert.equal(isValidResetEmail('   '), false);
        assert.equal(isValidResetEmail('not-an-email'), false);
        assert.equal(isValidResetEmail('missing@domain'), false);
        assert.equal(isValidResetEmail('@domain.com'), false);
    });

    it('builds actionCodeSettings pointing to /login without trailing double slashes', () => {
        assert.deepEqual(
            buildPasswordResetActionCodeSettings('https://pearlvera.netlify.app'),
            {
                url: 'https://pearlvera.netlify.app/login',
                handleCodeInApp: false,
            }
        );

        assert.deepEqual(
            buildPasswordResetActionCodeSettings('https://pearlvera.netlify.app///'),
            {
                url: 'https://pearlvera.netlify.app/login',
                handleCodeInApp: false,
            }
        );
    });

    it('keeps success message generic to prevent account enumeration', () => {
        assert.match(PASSWORD_RESET_SUCCESS_MESSAGE, /If an account exists/i);
        assert.doesNotMatch(PASSWORD_RESET_SUCCESS_MESSAGE, /found your account/i);
    });

    it('maps Firebase error codes safely without exposing account existence or raw messages', () => {
        assert.equal(
            getPasswordResetErrorMessage('auth/invalid-email'),
            'Please enter a valid email address.'
        );
        assert.equal(
            getPasswordResetErrorMessage('auth/too-many-requests'),
            'Too many attempts. Please wait a few minutes and try again.'
        );
        assert.equal(
            getPasswordResetErrorMessage('auth/network-request-failed'),
            'Network error. Please check your connection and try again.'
        );
        assert.equal(
            getPasswordResetErrorMessage('auth/unauthorized-continue-uri'),
            'Password reset is temporarily unavailable. Please try again later.'
        );
        assert.equal(
            getPasswordResetErrorMessage('auth/invalid-continue-uri'),
            'Password reset is temporarily unavailable. Please try again later.'
        );
        assert.equal(
            getPasswordResetErrorMessage('auth/user-not-found'),
            'Unable to send password reset email. Please try again.'
        );
        assert.equal(
            getPasswordResetErrorMessage('auth/internal-error'),
            'Unable to send password reset email. Please try again.'
        );
    });

    it('computes 60-second cooldown remaining accurately', () => {
        assert.equal(PASSWORD_RESET_COOLDOWN_SECONDS, 60);
        assert.equal(getRemainingCooldownSeconds(60_000, 0), 60);
        assert.equal(getRemainingCooldownSeconds(60_000, 59_001), 1);
        assert.equal(getRemainingCooldownSeconds(60_000, 60_000), 0);
        assert.equal(getRemainingCooldownSeconds(60_000, 75_000), 0);
    });

    it('extracts Firebase auth error codes safely from unknown values', () => {
        assert.equal(extractAuthErrorCode({ code: 'auth/invalid-email' }), 'auth/invalid-email');
        assert.equal(extractAuthErrorCode(new Error('boom')), '');
        assert.equal(extractAuthErrorCode(null), '');
        assert.equal(extractAuthErrorCode('auth/invalid-email'), '');
    });
});
