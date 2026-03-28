import React, { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProductPage from './pages/ProductPage';
import AdminPortal from './pages/AdminPortal';
import { CartProvider } from './context/CartContext';
import { AdminProvider, useAdmin } from './context/AdminContext';
import CMSSidebar from './components/CMSSidebar';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// Normal site layout with navbar + footer
function SiteLayout({ children }) {
  const { isLoggedIn } = useAdmin();
  return (
    <div style={{ 
      marginLeft: isLoggedIn ? '280px' : '0', 
      transition: 'margin-left 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      minHeight: '100vh',
      background: 'white'
    }}>
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}

function App() {
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [lerpPos, setLerpPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const onMouseMove = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMouseMove);
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  useEffect(() => {
    let raf;
    const animate = () => {
      setLerpPos(prev => ({
        x: prev.x + (mousePos.x - prev.x) * 0.08,
        y: prev.y + (mousePos.y - prev.y) * 0.08,
      }));
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [mousePos]);

  return (
    <AdminProvider>
      <CartProvider>
        <ScrollToTop />
        <CMSSidebar />
        <Routes>
          {/* Standalone admin — no navbar / footer */}
          <Route path="/admin-portal" element={<AdminPortal />} />

          {/* Main site pages */}
          <Route path="/" element={<SiteLayout><Home /></SiteLayout>} />
          <Route path="/product/:id" element={<SiteLayout><ProductPage /></SiteLayout>} />
        </Routes>

        {/* Custom cursor */}
        <div className="custom-cursor-container">
          <div className="cursor-glow" style={{ left: `${lerpPos.x}px`, top: `${lerpPos.y}px` }} />
          <div className="cursor-dot" style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }} />
        </div>
      </CartProvider>
    </AdminProvider>
  );
}

export default App;
