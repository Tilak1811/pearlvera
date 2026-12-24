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
                    : 'Something went wrong. Please email hello@pearlvera.in.'
            );
        }
    }

    if (submitted) {
        return (
            <div
                role="status"
                aria-live="polite"
                className="pv-success-pop rounded-[28px] border border-[#E6DACB] bg-white p-8 text-center shadow-[0_18px_46px_-26px_rgba(28,25,23,0.16)] sm:p-12"
            >
                <div className="mx-auto mb-5 flex justify-center">
                    <SuccessCheckmark size="md" />
                </div>
                <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#8E6F4E]">
                    Message Received
                </p>
                <h2
                    className="mt-2 text-2xl font-medium text-stone-950 sm:text-3xl"
                    style={{ fontFamily: 'var(--font-playfair)' }}
                >
                    Thank You for Reaching Out
                </h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-stone-600 sm:text-base">
                    We have received your message and our concierge team will respond within 24 hours.
                </p>
                <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn-squeeze mt-8 inline-flex min-h-11 items-center justify-center rounded-full border border-stone-300/90 bg-[#FCFBF9] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-stone-800 transition-colors hover:border-[#C5A880] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] focus-visible:ring-offset-2"
                >
                    Send Another Message
                </button>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-[28px] border border-stone-200/85 bg-white p-6 shadow-[0_18px_46px_-26px_rgba(28,25,23,0.16)] sm:p-9 lg:p-11"
            noValidate
        >
            <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#8E6F4E]">
                Direct Inquiry
            </p>
            <h2
                className="mt-2 text-2xl font-medium text-stone-950 sm:text-3xl"
                style={{ fontFamily: 'var(--font-playfair)' }}
            >
                Send Us a Message
            </h2>
            <div
                aria-hidden="true"
                className="mt-4 h-px w-12 bg-[#C5A880]/80"
            />
            <p className="mt-4 text-sm leading-6 text-stone-600">
                Have a bespoke request or order inquiry? Fill out the form below.
            </p>

            {serverError && (
                <div
                    role="alert"
                    className="mt-6 rounded-2xl border border-red-200/90 bg-red-50/90 px-4 py-3.5 text-sm text-red-700"
                >
                    {serverError}
                </div>
            )}

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="contact-name"
                        className="mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-stone-600"
                    >
                        Full Name
                    </label>
                    <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Ananya Sharma"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        {...register('name')}
                        className="min-h-11 w-full rounded-xl border border-stone-200/90 bg-[#FAF8F5] px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition-all duration-200 focus:border-[#C5A880] focus:bg-white focus:ring-2 focus:ring-[#C5A880]/20"
                    />
                    {errors.name && (
                        <p id="contact-name-error" className="mt-1.5 text-xs text-red-600">
                            {errors.name.message}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="contact-email"
                        className="mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-stone-600"
                    >
                        Email Address
                    </label>
                    <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        {...register('email')}
                        className="min-h-11 w-full rounded-xl border border-stone-200/90 bg-[#FAF8F5] px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition-all duration-200 focus:border-[#C5A880] focus:bg-white focus:ring-2 focus:ring-[#C5A880]/20"
                    />
                    {errors.email && (
                        <p id="contact-email-error" className="mt-1.5 text-xs text-red-600">
                            {errors.email.message}
                        </p>
                    )}
                </div>
            </div>

            <div className="mt-5">
                <label
                    htmlFor="contact-subject"
                    className="mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-stone-600"
                >
                    Subject
                </label>
                <input
                    id="contact-subject"
                    type="text"
                    placeholder="Order inquiry / Custom bridal piece"
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                    {...register('subject')}
                    className="min-h-11 w-full rounded-xl border border-stone-200/90 bg-[#FAF8F5] px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition-all duration-200 focus:border-[#C5A880] focus:bg-white focus:ring-2 focus:ring-[#C5A880]/20"
                />
                {errors.subject && (
                    <p id="contact-subject-error" className="mt-1.5 text-xs text-red-600">
                        {errors.subject.message}
                    </p>
                )}
            </div>

            <div className="mt-5">
                <label
                    htmlFor="contact-message"
                    className="mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-stone-600"
                >
                    Message
                </label>
                <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Tell us how we can assist you..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    {...register('message')}
                    className="w-full rounded-xl border border-stone-200/90 bg-[#FAF8F5] px-4 py-3 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 outline-none transition-all duration-200 focus:border-[#C5A880] focus:bg-white focus:ring-2 focus:ring-[#C5A880]/20"
                />
                {errors.message && (
                    <p id="contact-message-error" className="mt-1.5 text-xs text-red-600">
                        {errors.message.message}
                    </p>
                )}
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                className="btn-squeeze mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-stone-900 px-9 py-3.5 text-sm font-medium tracking-[0.06em] text-white transition-all duration-300 hover:bg-black hover:shadow-lg hover:shadow-stone-900/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
                {isSubmitting ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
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
