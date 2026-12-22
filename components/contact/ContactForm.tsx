'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Send } from 'lucide-react';
import { trackFormSubmit } from '@/lib/analytics';
import SuccessCheckmark from '@/components/ui/SuccessCheckmark';

const contactFormSchema = z.object({
    name: z.string().trim().min(2, 'Please enter your full name.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    subject: z.string().trim().min(3, 'Please enter a subject.'),
    message: z.string().trim().min(10, 'Message must be at least 10 characters.'),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export default function ContactForm() {
    const [submitted, setSubmitted] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ContactFormValues>({
        resolver: zodResolver(contactFormSchema),
    });

    async function onSubmit(data: ContactFormValues) {
        setServerError(null);

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.error || 'Failed to send message.');
            }

            trackFormSubmit('contact');
            setSubmitted(true);
            reset();
        } catch (err) {
            setServerError(
                err instanceof Error
                    ? err.message
                    : 'Something went wrong. Please email hello@pearlvera.com.'
            );
        }
    }

    if (submitted) {
        return (
            <div
                role="status"
                aria-live="polite"
                className="pv-success-pop rounded-3xl border border-[#E6DACB] bg-white p-10 text-center shadow-sm"
            >
                <div className="mx-auto mb-5 flex justify-center">
                    <SuccessCheckmark size="md" />
                </div>
                <h2
                    className="text-2xl font-medium text-stone-900"
                    style={{ fontFamily: 'var(--font-playfair)' }}
                >
                    Thank You for Reaching Out
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600">
                    We have received your message and our concierge team will respond within 24 hours.
                </p>
                <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn-squeeze mt-6 rounded-full border border-stone-300 px-6 py-2.5 text-xs uppercase tracking-widest text-stone-700 hover:bg-stone-50"
                >
                    Send Another Message
                </button>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm md:p-10"
            noValidate
        >
            <h2
                className="text-2xl font-medium text-stone-900"
                style={{ fontFamily: 'var(--font-playfair)' }}
            >
                Send Us a Message
            </h2>
            <p className="mt-2 text-sm text-stone-500">
                Have a bespoke request or order inquiry? Fill out the form below.
            </p>

            {serverError && (
                <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {serverError}
                </div>
            )}

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-xs uppercase tracking-wider text-stone-600">
                        Full Name
                    </label>
                    <input
                        id="contact-name"
                        type="text"
                        placeholder="Ananya Sharma"
                        {...register('name')}
                        className="w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-[#C5A880]"
                    />
                    {errors.name && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.name.message}</p>
                    )}
                </div>

                <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-xs uppercase tracking-wider text-stone-600">
                        Email Address
                    </label>
                    <input
                        id="contact-email"
                        type="email"
                        placeholder="you@example.com"
                        {...register('email')}
                        className="w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-[#C5A880]"
                    />
                    {errors.email && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>
                    )}
                </div>
            </div>

            <div className="mt-5">
                <label htmlFor="contact-subject" className="mb-1.5 block text-xs uppercase tracking-wider text-stone-600">
                    Subject
                </label>
                <input
                    id="contact-subject"
                    type="text"
                    placeholder="Order inquiry / Custom bridal piece"
                    {...register('subject')}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-[#C5A880]"
                />
                {errors.subject && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.subject.message}</p>
                )}
            </div>

            <div className="mt-5">
                <label htmlFor="contact-message" className="mb-1.5 block text-xs uppercase tracking-wider text-stone-600">
                    Message
                </label>
                <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Tell us how we can assist you..."
                    {...register('message')}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-[#C5A880]"
                />
                {errors.message && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.message.message}</p>
                )}
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                className="btn-squeeze mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-8 py-3.5 text-sm font-medium tracking-wider text-white hover:bg-stone-800 disabled:opacity-60"
            >
                {isSubmitting ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                    </>
                ) : (
                    <>
                        <Send className="h-4 w-4" />
                        Send Message
                    </>
                )}
            </button>
        </form>
    );
}
