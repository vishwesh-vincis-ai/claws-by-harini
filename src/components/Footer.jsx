import React, { useState, useEffect } from 'react';
import { Instagram, MessageCircle, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Editable } from '../context/AdminContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function Footer() {
  const [footerText, setFooterText] = useState('');

  useEffect(() => {
    axios.get(`${API_URL}/content/footer_text`).then(res => setFooterText(res.data));
  }, []);

  return (
    <footer className="footer section-lavender" style={{ borderTop: '1px solid rgba(242, 167, 195, 0.2)', paddingBottom: '3rem' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem', marginBottom: '4rem' }}>
          <div>
            <Link to="/" className="nav-logo" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}><span className="gradient-text">Claws by Harini</span></Link>
            <Editable sectionKey="footer_text" type="text" initialValue={footerText}>
               <p style={{ opacity: 0.7, maxWidth: '300px' }}>{footerText || "Handpicked premium accessories to make every hair day a special one."}</p>
            </Editable>
          </div>
          <div>
            <h4 style={{ marginBottom: '1.5rem', fontWeight: 700 }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', opacity: 0.8 }}>
              <Link to="/hair-claws">Hair Claws</Link>
              <Link to="/claw-boxes">Claw Boxes</Link>
              <Link to="/gift-hampers">Gift Hampers</Link>
            </div>
          </div>
          <div>
            <h4 style={{ marginBottom: '1.5rem', fontWeight: 700 }}>Stay Connected</h4>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <a href="https://instagram.com" className="btn-pink" style={{ width: '45px', height: '45px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><Instagram size={20} /></a>
              <a href="https://wa.me/919789451074" className="btn-lavender" style={{ width: '45px', height: '45px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><MessageCircle size={20} /></a>
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.9rem', opacity: 0.6 }}>
          <p>© {new Date().getFullYear()} Claws by Harini. All rights reserved.</p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>Made with <Heart size={14} fill="#F2A7C3" color="#F2A7C3" /> for you.</span>
            <Link to="/admin-portal" style={{ opacity: 0.35, fontSize: '0.75rem', textDecoration: 'none', color: 'inherit', letterSpacing: '0.08em' }}>admin</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
