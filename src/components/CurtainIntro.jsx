import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function CurtainIntro() {
    const [isOpen, setIsOpen] = useState(false);
    const [show, setShow] = useState(true);
    const location = useLocation();

    const STRIPS = 25;

    useEffect(() => {
        setIsOpen(false);
        setShow(true);
        const timer = setTimeout(() => {
            setIsOpen(true);
            setTimeout(() => setShow(false), 3000);
        }, 100);
        return () => clearTimeout(timer);
    }, [location.pathname]);

    if (!show) return null;

    const renderSide = (side) => {
        const isLeft = side === 'left';
        return Array.from({ length: STRIPS }).map((_, i) => {
            const delay = isLeft ? (STRIPS - i) * 0.03 : i * 0.03;
            return (
                <div 
                    key={i}
                    style={{
                        position: 'absolute',
                        top: '-5vh', height: '110vh',
                        width: `${100 / STRIPS}%`,
                        left: isLeft ? `${(i * 100) / STRIPS}%` : 'auto',
                        right: !isLeft ? `${(i * 100) / STRIPS}%` : 'auto',
                        background: 'linear-gradient(90deg, #600 0%, #B00 50%, #600 100%)', // DEEPER RED
                        boxShadow: 'inset 0 0 30px rgba(0,0,0,0.5)',
                        transform: isOpen 
                            ? `${isLeft ? 'translateX(-120%) scaleX(0.5)' : 'translateX(120%) scaleX(0.5)'}`
                            : 'translateX(0) scaleX(1)',
                        transition: `transform 1.6s cubic-bezier(0.45, 0, 0.55, 1) ${delay}s`,
                        zIndex: isLeft ? (STRIPS - i) : i
                    }}
                />
            );
        });
    }

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000000, pointerEvents: isOpen ? 'none' : 'auto', display: 'flex', overflow: 'hidden' }}>
            <div style={{ width: '50%', height: '100%', position: 'relative' }}>{renderSide('left')}</div>
            <div style={{ width: '50%', height: '100%', position: 'relative' }}>{renderSide('right')}</div>
            <div style={{ 
                position: 'absolute', inset: 0,
                background: 'radial-gradient(circle, transparent 20%, rgba(0,0,0,0.6) 100%)',
                opacity: isOpen ? 0 : 1, transition: 'opacity 2s ease-out', pointerEvents: 'none'
            }} />
        </div>
    );
}
