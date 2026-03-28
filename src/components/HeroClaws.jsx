import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 160;
const framePaths = Array.from({ length: TOTAL_FRAMES }, (_, i) =>
    `/claws-scatter/ezgif-frame-${String(i + 1).padStart(3, '0')}.jpg`
);

const MARQUEE_TEXT = "🎀 • Claws by Harini • Handpicked • ✦ • Premium • Aesthetic • ♡ • Made for You • ✿ • Girly • ";

export default function HeroClaws() {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const sceneRef = useRef(null);
    const overlayRef = useRef(null);
    const canvasContainerRef = useRef(null);
    const imagesRef = useRef([]);
    const [loaded, setLoaded] = useState(false);
    const [sideWidth, setSideWidth] = useState(0);
    const [isCurtainOpen, setIsCurtainOpen] = useState(false);

    useEffect(() => {
        let isMounted = true;
        let loadedCount = 0;
        const images = [];

        framePaths.forEach((src, i) => {
            const img = new Image();
            img.src = src;
            img.onload = () => {
                loadedCount++;
                if (loadedCount >= TOTAL_FRAMES && isMounted) setLoaded(true);
            };
            img.onerror = () => {
                loadedCount++;
                if (loadedCount >= TOTAL_FRAMES && isMounted) setLoaded(true);
            };
            images[i] = img;
        });
        imagesRef.current = images;

        // Force loaded after 5s as fallback
        const fallback = setTimeout(() => {
            if (isMounted && !loaded) setLoaded(true);
        }, 5000);

        return () => {
            isMounted = false;
            clearTimeout(fallback);
        };
    }, []);

    useEffect(() => {
        if (loaded) {
            setTimeout(() => {
                setIsCurtainOpen(true);
                const tl = gsap.timeline({ delay: 0.5 });
                tl.fromTo(".stagger-word", 
                    { y: -100, opacity: 0 },
                    { y: 0, opacity: 1, duration: 1, ease: "bounce.out", stagger: 0.2 }
                );
                tl.fromTo(".fade-in-late",
                    { opacity: 0, y: 20 },
                    { opacity: 1, y: 0, duration: 0.8, stagger: 0.2 },
                    "-=0.5"
                );
            }, 300);
        }
    }, [loaded]);

    useEffect(() => {
        if (!loaded) return;

        const canvas = canvasRef.current;
        const container = containerRef.current;
        const scene = sceneRef.current;
        const overlay = overlayRef.current;
        const canvasContainer = canvasContainerRef.current;
        if (!canvas || !container || !scene || !overlay || !canvasContainer) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const drawFrame = (frameIndex) => {
            const img = imagesRef.current[frameIndex];
            if (!img || !img.complete || img.naturalWidth === 0) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const imgRatio = img.naturalWidth / img.naturalHeight;
            const drawH = canvas.height;
            const drawW = canvas.height * imgRatio;
            const drawX = (canvas.width - drawW) / 2;
            ctx.drawImage(img, drawX, 0, drawW, drawH);
        };

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            const firstImg = imagesRef.current[0];
            if (firstImg && firstImg.naturalWidth > 0) {
                const imgRatio = firstImg.naturalWidth / firstImg.naturalHeight;
                setSideWidth((canvas.width - (canvas.height * imgRatio)) / 2);
            }
            drawFrame(0);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: container,
                start: "top top",
                end: "+=300%",
                pin: true,
                scrub: true,
                onUpdate: (self) => {
                    const f = Math.min(Math.floor(self.progress * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
                    requestAnimationFrame(() => drawFrame(f));
                }
            }
        });

        gsap.set(overlay, { xPercent: -50, yPercent: -50 });
        tl.fromTo(overlay, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3 }, 0);
        tl.to(overlay, { duration: 0.6 }, 0.4);

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            tl.kill();
        };
    }, [loaded]);

    return (
        <section ref={containerRef} id="top" className="hero-scroll-section" style={{ width: '100%', background: '#FFFFFF', position: 'relative' }}>
            <div ref={sceneRef} style={{ height: '100vh', width: '100%', position: 'relative', overflow: 'hidden' }}>
                <div className="marquee-strip left" style={{
                    width: `${sideWidth}px`,
                    background: 'linear-gradient(180deg, rgba(232,196,240,0.3), rgba(249,198,208,0.3), rgba(196,212,240,0.3), rgba(196,240,232,0.3), rgba(240,212,196,0.3), rgba(232,196,240,0.3))',
                    backgroundSize: '100% 400%',
                    animation: 'marqueeGradientShift 8s ease infinite alternate',
                    backdropFilter: 'blur(30px)',
                    WebkitBackdropFilter: 'blur(30px)',
                    borderRight: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                    <div className="marquee-content marquee-up" style={{ color: '#A066B8', width: '100%' }}>
                        {Array(10).fill(MARQUEE_TEXT).join("")}
                    </div>
                    <div className="marquee-reflection reflection-left"></div>
                </div>

                <div className="marquee-strip right" style={{
                    width: `${sideWidth}px`,
                    background: 'linear-gradient(180deg, rgba(240,212,196,0.3), rgba(196,240,232,0.3), rgba(196,212,240,0.3), rgba(249,198,208,0.3), rgba(232,196,240,0.3), rgba(240,212,196,0.3))',
                    backgroundSize: '100% 400%',
                    animation: 'marqueeGradientShift 8s ease infinite alternate-reverse',
                    backdropFilter: 'blur(30px)',
                    WebkitBackdropFilter: 'blur(30px)',
                    borderLeft: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                    <div className="marquee-content marquee-down" style={{ color: '#A066B8', width: '100%' }}>
                        {Array(10).fill(MARQUEE_TEXT).join("")}
                    </div>
                    <div className="marquee-reflection reflection-right"></div>
                </div>

                <div ref={canvasContainerRef} style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 2 }}>
                    <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>

                <div ref={overlayRef} className="hero-overlay-content" style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 10, textAlign: 'center', width: '100%', pointerEvents: 'auto' }}>
                    <h1 style={{ fontSize: 'max(6rem, 10vw)', color: '#B35D7F', fontStyle: 'italic', whiteSpace: 'nowrap', margin: 0, filter: 'drop-shadow(0 0 40px rgba(255,255,255,0.9))', display: 'flex', justifyContent: 'center', gap: '0.5em' }}>
                        {"Claws by Harini".split(" ").map((word, i) => (
                            <span key={i} className="stagger-word" style={{ display: 'inline-block' }}>{word}</span>
                        ))}
                    </h1>
                    <p className="fade-in-late" style={{ fontSize: '1.8rem', fontWeight: 600, marginTop: '1rem', color: '#333', opacity: 0 }}>
                        Premium Handcrafted Accessories
                    </p>
                    <div className="fade-in-late" style={{ marginTop: '3.5rem', display: 'flex', gap: '2rem', justifyContent: 'center', opacity: 0 }}>
                        <a href="#about" className="btn btn-pink" style={{ background: '#B35D7F', padding: '1.2rem 4rem' }}>Our Story</a>
                        <a href="#hair-claws" className="btn btn-lavender" style={{ padding: '1.2rem 4rem' }}>Collection</a>
                    </div>
                </div>
            </div>

            {!loaded && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#F8F4FF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 1000000 }}>
                    <div className="loading-spinner" style={{ width: '60px', height: '60px', border: '5px solid rgba(179,93,127,0.1)', borderTop: '5px solid #B35D7F', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                </div>
            )}
        </section>
    );
}