'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

type ScrollRevealProps = {
    children: ReactNode;
    delay?: number;
    y?: number;
    className?: string;
};

export default function ScrollReveal({
    children,
    delay = 0,
    y = 18,
    className,
}: ScrollRevealProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
                duration: 0.5,
                delay,
                ease: [0.22, 1, 0.36, 1],
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
