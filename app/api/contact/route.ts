import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebaseAdmin';
import {
    consumeContactRateLimit,
    extractClientIp,
    type RateLimitFirestoreLike,
} from '@/lib/contactRateLimit';

const contactSchema = z.object({
    name: z.string().trim().min(2, 'Please enter your name.').max(100),
    email: z.string().trim().email('Please enter a valid email address.').max(150),
    subject: z.string().trim().min(3, 'Please enter a subject.').max(150),
    message: z.string().trim().min(10, 'Please enter at least 10 characters.').max(2000),
});

export async function POST(request: NextRequest) {
    try {
        const rateLimitSecret = process.env.CONTACT_RATE_LIMIT_SECRET;
        if (!rateLimitSecret || !rateLimitSecret.trim()) {
            console.error('[Contact API] Rate limiter configuration is missing.');
            return NextResponse.json(
                { error: 'Unable to send your message right now. Please email hello@pearlvera.com.' },
                { status: 503 }
            );
        }

        const clientIp = extractClientIp(request.headers);

        let rateLimit;
        try {
            rateLimit = await consumeContactRateLimit({
                db: adminDb as unknown as RateLimitFirestoreLike,
                clientIp,
                secret: rateLimitSecret,
            });
        } catch {
            console.error('[Contact API] Rate limit check failed.');
            return NextResponse.json(
                { error: 'Unable to send your message right now. Please try again later or email hello@pearlvera.com.' },
                { status: 503 }
            );
        }

        if (!rateLimit.allowed) {
            return NextResponse.json(
                {
                    error: 'Too many messages sent. Please wait a few minutes before trying again.',
                    retryAfterSeconds: rateLimit.retryAfterSeconds,
                },
                {
                    status: 429,
                    headers: {
                        'Retry-After': String(rateLimit.retryAfterSeconds),
                        'X-RateLimit-Limit': String(rateLimit.limit),
                        'X-RateLimit-Remaining': '0',
                        'X-RateLimit-Reset': String(Math.ceil(rateLimit.resetAtMs / 1000)),
                    },
                }
            );
        }

        const body = await request.json();
        const parsed = contactSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0]?.message || 'Invalid form submission.' },
                { status: 400 }
            );
        }

        await adminDb.collection('inquiries').add({
            ...parsed.data,
            status: 'new',
            createdAt: FieldValue.serverTimestamp(),
        });

        return NextResponse.json(
            { success: true },
            {
                headers: {
                    'X-RateLimit-Limit': String(rateLimit.limit),
                    'X-RateLimit-Remaining': String(rateLimit.remaining),
                    'X-RateLimit-Reset': String(Math.ceil(rateLimit.resetAtMs / 1000)),
                },
            }
        );
    } catch {
        console.error('[Contact API] Failed to store inquiry.');
        return NextResponse.json(
            { error: 'Unable to send your message right now. Please email hello@pearlvera.com.' },
            { status: 500 }
        );
    }
}
