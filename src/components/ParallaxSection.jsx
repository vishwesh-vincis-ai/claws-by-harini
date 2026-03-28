import React, { useEffect, useRef } from 'react';

export default function ParallaxSection({ children, speed = 0.1 }) {
    const sectionRef = useRef(null);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        const handleScroll = () => {
            const rect = el.getBoundingClientRect();
            const offset = rect.top * speed;
            el.style.transform = `translateY(${offset}px)`;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, [speed]);

    return (
        <div ref={sectionRef} style={{ willChange: 'transform' }}>
            {children}
        </div>
    );
}
