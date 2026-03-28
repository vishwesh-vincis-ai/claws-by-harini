import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';

export default function AdminPortal() {
    const [user, setUser] = useState('');
    const [pass, setPass] = useState('');
    const [error, setError] = useState('');
    const { login } = useAdmin();
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        const success = login(user, pass);
        if (success) {
            navigate('/'); // redirect to the live site to use the sidebar overlay
        } else {
            setError('Wrong credentials. Try again. (vish/123)');
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #FDF7F9 0%, #F8F4FF 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <form onSubmit={handleLogin} style={{ background: 'white', padding: '4rem', borderRadius: '40px', boxShadow: '0 40px 80px rgba(179,93,127,0.15)', width: '100%', maxWidth: '420px', textAlign: 'center' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#B35D7F', marginBottom: '0.5rem' }}>Claws CMS</h1>
                <p style={{ opacity: 0.5, marginBottom: '3rem' }}>Admin Overlay Login</p>
                {error && <p style={{ color: '#ff6b6b', marginBottom: '1.5rem', background: '#fff5f5', padding: '0.8rem', borderRadius: '12px' }}>{error}</p>}
                
                <input 
                    value={user} onChange={e => setUser(e.target.value)} 
                    placeholder="Username" 
                    style={{ width: '100%', padding: '1rem 1.2rem', borderRadius: '20px', border: '1.5px solid #eee', outline: 'none', fontSize: '1rem', background: '#fafafa', boxSizing: 'border-box' }} 
                />
                
                <input 
                    value={pass} onChange={e => setPass(e.target.value)} 
                    type="password" placeholder="Password" 
                    style={{ width: '100%', padding: '1rem 1.2rem', borderRadius: '20px', border: '1.5px solid #eee', outline: 'none', fontSize: '1rem', background: '#fafafa', boxSizing: 'border-box', marginTop: '1rem' }} 
                />
                
                <button type="submit" style={{ width: '100%', marginTop: '2rem', padding: '1.2rem', background: '#B35D7F', color: 'white', border: 'none', borderRadius: '50px', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}>
                    Enter Portal Overlay
                </button>
            </form>
        </div>
    );
}
