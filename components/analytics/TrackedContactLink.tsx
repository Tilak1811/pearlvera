'use client';

import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { trackContactClick, type ContactMethod } from '@/lib/analytics';

type TrackedContactLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    method: ContactMethod;
    children: ReactNode;
};

/**
 * Client link wrapper that records contact/social click events before navigation.
 */
export default function TrackedContactLink({
    href,
    method,
    onClick,
    children,
    ...props
}: TrackedContactLinkProps) {
    function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
        trackContactClick(method);
        onClick?.(event);
    }

    if (href.startsWith('/')) {
        return (
            <Link href={href} onClick={handleClick} {...props}>
                {children}
            </Link>
        );
    }

    return (
        <a href={href} onClick={handleClick} {...props}>
            {children}
        </a>
    );
}
