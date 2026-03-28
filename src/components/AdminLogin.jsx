import React, { useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import axios from 'axios';
import { LogIn, Lock } from 'lucide-react';

const AdminLogin = () => {
    const { login } = useAdmin();
    const [user, setUser] = useState('');
    const [pass, setPass] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:4000/api/auth/login', { username: user, password: pass });
            login(res.data.token);
            window.location.href = '/'; // Go to home to start editing
        } catch (err) { alert('Login failed'); }
    };

    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8F4FF' }}>
            <div style={{ background: 'white', padding: '3rem', borderRadius: '30px', boxShadow: '0 20px 60px rgba(0,0,0,0.05)', width: '400px', textAlign: 'center' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <div style={{ width: '60px', height: '60px', background: '#FDECF2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                        <Lock color="#B35D7F" size={30} />
                    </div>
                    <h1 style={{ fontSize: '1.5rem', color: '#333' }}>Claws Admin Portal</h1>
                </div>
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <input type="text" placeholder="Username" value={user} onChange={e => setUser(e.target.value)} style={{ padding: '0.8rem 1.2rem', borderRadius: '50px', border: '1px solid #eee', outline: 'none' }} />
                    <input type="password" placeholder="Password" value={pass} onChange={e => setPass(e.target.value)} style={{ padding: '0.8rem 1.2rem', borderRadius: '50px', border: '1px solid #eee', outline: 'none' }} />
                    <button type="submit" style={{ padding: '1rem', background: '#B35D7F', color: 'white', borderRadius: '50px', border: 'none', fontWeight: 600, cursor: 'pointer', marginTop: '1rem' }}>Start Portal Access</button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
