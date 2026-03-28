import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Package, Image as ImageIcon, LogOut, Save, Plus, X, Upload } from 'lucide-react';
import axios from 'axios';

const API_URL = '/api';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    if (isAuthenticated) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${localStorage.getItem('token')}`;
    }
  }, [isAuthenticated]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login onLogin={() => setIsAuthenticated(true)} /> : <Navigate to="/" />} />
        <Route path="/*" element={isAuthenticated ? <AdminLayout onLogout={() => {
          localStorage.removeItem('token');
          setIsAuthenticated(false);
        }} /> : <Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
};

const Login = ({ onLogin }) => {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { username: user, password: pass });
      localStorage.setItem('token', res.data.token);
      onLogin();
    } catch (err) { alert('Login failed'); }
  };

  return (
    <div className="login-container">
      <div className="card">
        <h1>Claws Admin Access</h1>
        <form onSubmit={handleLogin}>
          <input type="text" placeholder="Username" value={user} onChange={e => setUser(e.target.value)} />
          <input type="password" placeholder="Password" value={pass} onChange={e => setPass(e.target.value)} />
          <button type="submit">Authenticate</button>
        </form>
      </div>
    </div>
  );
};

const AdminLayout = ({ onLogout }) => {
  const { pathname } = useLocation();
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2 style={{ padding: '0 1rem', marginBottom: '2rem' }}>Claws CMS</h2>
        <nav>
          <NavLink to="/" icon={<LayoutDashboard size={20} />} label="Overview" active={pathname === '/'} />
          <NavLink to="/content" icon={<FileText size={20} />} label="Content (About/Footer)" active={pathname === '/content'} />
          <NavLink to="/listings" icon={<Package size={20} />} label="Manage Listings" active={pathname.startsWith('/listings')} />
          <div className="nav-item" style={{ marginTop: '2rem' }} onClick={onLogout}><LogOut size={20} /> Logout</div>
        </nav>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<div className="glass-panel"><h1>Welcome, harini admin dashboard is active.</h1></div>} />
          <Route path="/content" element={<ContentManager />} />
          <Route path="/listings" element={<ListingsOverview />} />
          <Route path="/listings/add" element={<ProductForm />} />
        </Routes>
      </main>
    </div>
  );
};

const NavLink = ({ to, icon, label, active }) => (
  <Link to={to} className={`nav-item ${active ? 'active' : ''}`}>{icon} {label}</Link>
);

const ContentManager = () => {
  const [about, setAbout] = useState('');
  const [footer, setFooter] = useState('');

  useEffect(() => {
    axios.get(`${API_URL}/content/about_text`).then(r => setAbout(r.data));
    axios.get(`${API_URL}/content/footer_text`).then(r => setFooter(r.data));
  }, []);

  const save = async (key, val) => {
    await axios.post(`${API_URL}/content/save-draft`, { section_key: key, content_type: 'text', value_draft: val });
    await axios.post(`${API_URL}/content/publish`, { section_key: key });
    alert(`${key} Updated Live!`);
  };

  return (
    <div className="glass-panel">
      <h1>Site Content Editor</h1>
      <div style={{ marginBottom: '2rem' }}>
        <h3>About Section</h3>
        <textarea value={about} onChange={e => setAbout(e.target.value)} rows="5" />
        <button onClick={() => save('about_text', about)}>Save About</button>
      </div>
      <div>
        <h3>Footer Section</h3>
        <textarea value={footer} onChange={e => setFooter(e.target.value)} rows="3" />
        <button onClick={() => save('footer_text', footer)}>Save Footer</button>
      </div>
    </div>
  );
};

const ListingsOverview = () => {
  const [listings, setListings] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_URL}/listings`).then(res => setListings(res.data));
  }, []);

  const categories = ['Hair Claws', 'Claw Boxes', 'Gift Hampers'];

  return (
    <div className="glass-panel">
      <h1>Products Management</h1>
      {categories.map(cat => (
        <section key={cat} style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ color: 'var(--primary)' }}>{cat}</h2>
            <button style={{ width: 'auto' }} onClick={() => navigate(`/listings/add?category=${cat}`)}><Plus size={18} /> Add Item</button>
          </div>
          <div className="grid">
            {listings.filter(l => l.category === cat).map(item => (
              <div key={item.id} className="product-card">
                <img src={item.images?.[0] || 'https://via.placeholder.com/200'} />
                <h4>{item.name}</h4>
                <p>₹{item.price}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

const ProductForm = () => {
  const navigate = useNavigate();
  const cat = new URLSearchParams(useLocation().search).get('category') || 'Hair Claws';
  
  const [form, setForm] = useState({ name: '', price: '', description: '', category: cat, images: [] });
  const [colors, setColors] = useState([{ name: '', images: [] }]);

  const handleSave = async () => {
    const formData = new FormData();
    Object.keys(form).forEach(key => {
      if (key !== 'images') formData.append(key, form[key]);
    });
    formData.append('colors', JSON.stringify(colors));
    formData.append('status', 'published');
    
    // In demo mode, we simulation
    await axios.post(`${API_URL}/listings`, formData);
    alert('Product added successfully!');
    navigate('/listings');
  };

  return (
    <div className="glass-panel">
      <h1>Add {cat}</h1>
      <div className="grid">
        <div>
          <label>Product Name</label>
          <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ex: Pastel Claw" />
          <label>Price (₹)</label>
          <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label>Description</label>
          <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows="4" />
        </div>
      </div>

      <h3 style={{ marginTop: '2rem' }}>Color Variations</h3>
      {colors.map((color, idx) => (
        <div key={idx} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '1rem', marginBottom: '1rem' }}>
          <input placeholder="Color Name (e.g. Pink Pearl)" value={color.name} onChange={e => {
            const newColors = [...colors];
            newColors[idx].name = e.target.value;
            setColors(newColors);
          }} />
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', opacity: 0.6 }}>
            <Upload size={20} /> Upload Images for this color (Coming in integration)
          </div>
        </div>
      ))}
      <button style={{ width: 'auto', background: 'var(--border)' }} onClick={() => setColors([...colors, { name: '', images: [] }])}>+ Add Color Option</button>

      <div style={{ marginTop: '3rem', display: 'flex', gap: '1rem' }}>
        <button onClick={handleSave}>Publish Product</button>
        <button style={{ background: 'transparent', border: '1px solid var(--border)' }} onClick={() => navigate('/listings')}>Cancel</button>
      </div>
    </div>
  );
};

export default App;
