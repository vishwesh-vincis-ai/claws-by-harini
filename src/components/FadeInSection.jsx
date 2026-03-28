import React, { useState, useEffect, useRef } from 'react';

export default function FadeInSection({ children }) {
    const [isVisible, setVisible] = useState(false);
    const domRef = useRef();

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            // In your case there's only one element to observe:
            if (entries[0].isIntersecting) {
                setVisible(true);
                observer.unobserve(domRef.current); // Stop observing once it's visible
            }
        });

        const currentRef = domRef.current;
        if (currentRef) observer.observe(currentRef);

        return () => {
            if (currentRef) observer.unobserve(currentRef);
        };
    }, []);

    return (
        <div
            ref={domRef}
            className={`fade-in-section ${isVisible ? 'is-visible' : ''}`}
        >
            {children}
        </div>
    );
}
