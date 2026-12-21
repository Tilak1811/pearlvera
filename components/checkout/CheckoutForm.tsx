'use client';

import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import { auth, db } from '@/lib/firebase';
import {
    calculateNonDestructivePrefill,
    type CheckoutData,
} from '@/lib/checkoutValidation';

export type { CheckoutData };

type Props = {
    value: CheckoutData;
    onChange: (data: CheckoutData) => void;
};

export default function CheckoutForm({
    value,
    onChange,
}: Props) {
    const [loadingProfile, setLoadingProfile] = useState(true);
    const valueRef = useRef(value);
    const onChangeRef = useRef(onChange);

    useEffect(() => {
        valueRef.current = value;
    }, [value]);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        let isCancelled = false;

        const unsubscribe = onAuthStateChanged(
            auth,
            async (user: User | null) => {
                if (!user) {
                    if (!isCancelled) {
                        setLoadingProfile(false);
                    }
                    return;
                }

                try {
                    const userRef = doc(db, 'users', user.uid);
                    const userSnap = await getDoc(userRef);

                    if (isCancelled) return;

                    const updates = calculateNonDestructivePrefill(
                        valueRef.current,
                        userSnap.exists() ? userSnap.data() : null,
                        user
                    );

                    if (Object.keys(updates).length > 0) {
                        onChangeRef.current({
                            ...valueRef.current,
                            ...updates,
                        });
                    }
                } catch (error) {
                    console.error(
                        'Failed to load profile:',
                        error
                    );
                } finally {
                    if (!isCancelled) {
                        setLoadingProfile(false);
                    }
                }
            }
        );

        return () => {
            isCancelled = true;
            unsubscribe();
        };
    }, []);

    function updateField(
        field: keyof CheckoutData,
        fieldValue: string
    ) {
        onChangeRef.current({
            ...valueRef.current,
            [field]: fieldValue,
        });
    }

    return (
        <div className="rounded-3xl bg-white p-8 shadow-sm md:p-10">

            <div className="mb-8">
                <p className="text-xs uppercase tracking-[0.3em] text-stone-400">
                    Your Details
                </p>

                <h2
                    className="mt-2 text-3xl text-stone-900"
                    style={{
                        fontFamily: 'var(--font-playfair)',
                    }}
                >
                    Contact Information
                </h2>

                {loadingProfile && (
                    <p className="mt-2 text-sm text-stone-400">
                        Loading your profile...
                    </p>
                )}
            </div>

            <div className="space-y-5">

                <div>
                    <label
                        htmlFor="checkout-full-name"
                        className="mb-2 block text-sm font-medium text-stone-800"
                    >
                        Full Name
                    </label>
                    <input
                        id="checkout-full-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        value={value.fullName}
                        onChange={(e) =>
                            updateField('fullName', e.target.value)
                        }
                        placeholder="Full Name"
                        className="w-full rounded-2xl border border-stone-300 bg-white px-5 py-4 text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                    />
                </div>

                <div>
                    <label
                        htmlFor="checkout-email"
                        className="mb-2 block text-sm font-medium text-stone-800"
                    >
                        Email Address
                    </label>
                    <input
                        id="checkout-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={value.email}
                        onChange={(e) =>
                            updateField('email', e.target.value)
                        }
                        placeholder="Email Address"
                        className="w-full rounded-2xl border border-stone-300 bg-white px-5 py-4 text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                    />
                </div>

                <div>
                    <label
                        htmlFor="checkout-phone"
                        className="mb-2 block text-sm font-medium text-stone-800"
                    >
                        Phone Number
                    </label>
                    <input
                        id="checkout-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={value.phone}
                        onChange={(e) =>
                            updateField('phone', e.target.value)
                        }
                        placeholder="Phone Number"
                        className="w-full rounded-2xl border border-stone-300 bg-white px-5 py-4 text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                    />
                </div>

            </div>

            <div className="mb-8 mt-12">
                <p className="text-xs uppercase tracking-[0.3em] text-stone-400">
                    Delivery
                </p>

                <h2
                    className="mt-2 text-3xl text-stone-900"
                    style={{
                        fontFamily: 'var(--font-playfair)',
                    }}
                >
                    Shipping Address
                </h2>
            </div>

            <div className="space-y-5">

                <div>
                    <label
                        htmlFor="checkout-street"
                        className="mb-2 block text-sm font-medium text-stone-800"
                    >
                        Street Address
                    </label>
                    <input
                        id="checkout-street"
                        name="street"
                        type="text"
                        autoComplete="street-address"
                        value={value.street}
                        onChange={(e) =>
                            updateField('street', e.target.value)
                        }
                        placeholder="Street Address"
                        className="w-full rounded-2xl border border-stone-300 bg-white px-5 py-4 text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                    />
                </div>

                <div className="grid gap-5 md:grid-cols-2">

                    <div>
                        <label
                            htmlFor="checkout-city"
                            className="mb-2 block text-sm font-medium text-stone-800"
                        >
                            City
                        </label>
                        <input
                            id="checkout-city"
                            name="city"
                            type="text"
                            autoComplete="address-level2"
                            value={value.city}
                            onChange={(e) =>
                                updateField('city', e.target.value)
                            }
                            placeholder="City"
                            className="w-full rounded-2xl border border-stone-300 bg-white px-5 py-4 text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="checkout-state"
                            className="mb-2 block text-sm font-medium text-stone-800"
                        >
                            State
                        </label>
                        <input
                            id="checkout-state"
                            name="state"
                            type="text"
                            autoComplete="address-level1"
                            value={value.state}
                            onChange={(e) =>
                                updateField('state', e.target.value)
                            }
                            placeholder="State"
                            className="w-full rounded-2xl border border-stone-300 bg-white px-5 py-4 text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                        />
                    </div>

                </div>

                <div>
                    <label
                        htmlFor="checkout-pin-code"
                        className="mb-2 block text-sm font-medium text-stone-800"
                    >
                        PIN Code
                    </label>
                    <input
                        id="checkout-pin-code"
                        name="pinCode"
                        type="text"
                        autoComplete="postal-code"
                        value={value.pinCode}
                        onChange={(e) =>
                            updateField('pinCode', e.target.value)
                        }
                        placeholder="PIN Code"
                        className="w-full rounded-2xl border border-stone-300 bg-white px-5 py-4 text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                    />
                </div>

            </div>

        </div>
    );
}