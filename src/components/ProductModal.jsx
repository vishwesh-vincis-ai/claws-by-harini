import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { X, Camera, Palette, Save } from 'lucide-react';

const CATEGORIES = ['Hair Claws', 'Claw Boxes', 'Gift Hampers'];

export default function ProductModal({ product, onClose, onSaved }) {
    const [form, setForm] = useState(product || { name: '', price: '', category: 'Hair Claws', description: '', colors: [] });
    const [activeTab, setActiveTab] = useState('main'); // 'main' | color index
    const [imagesByTab, setImagesByTab] = useState(() => {
        const map = { main: product?.images || [] };
        (product?.colors || []).forEach((c, i) => { map[i] = c.images || []; });
        return map;
    });
    const [newFiles, setNewFiles] = useState({});
    const [saving, setSaving] = useState(false);

    // Cleanup object URLs to prevent memory leaks
    useEffect(() => {
        return () => {
            Object.values(newFiles).flat().forEach(f => {
                if (f.preview) URL.revokeObjectURL(f.preview);
            });
        };
    }, []);

    const addColor = () => {
        const name = prompt('Color name (e.g. Lavender):');
        if (!name) return;
        const newIdx = form.colors.length;
        setForm(f => ({ ...f, colors: [...f.colors, { name, images: [] }] }));
        setImagesByTab(m => ({ ...m, [newIdx]: [] }));
    };

    const removeColor = (idx) => {
        const cols = [...form.colors];
        cols.splice(idx, 1);
        setForm(f => ({ ...f, colors: cols }));
        if (activeTab === idx) setActiveTab('main');
    };

    const addFiles = (e, tab) => {
        const files = Array.from(e.target.files).map(f => {
            f.preview = URL.createObjectURL(f);
            return f;
        });
        setNewFiles(f => ({ ...f, [tab]: [...(f[tab] || []), ...files] }));
    };

    const removeExisting = (tab, url) => setImagesByTab(m => ({ ...m, [tab]: m[tab].filter(u => u !== url) }));
    const removeNew = (tab, idx) => setNewFiles(f => ({ ...f, [tab]: f[tab].filter((_, i) => i !== idx) }));

    const uploadFiles = async (files, folder) => {
        const urls = [];
        for (const file of files) {
            const path = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
            const { error: uploadErr } = await supabase.storage.from('product-images').upload(path, file);
            if (!uploadErr) {
                const { data } = supabase.storage.from('product-images').getPublicUrl(path);
                urls.push(data.publicUrl);
            } else {
                console.error("Upload error:", uploadErr);
                throw new Error("Supabase Bucket Policy Error: " + uploadErr.message);
            }
        }
        return urls;
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Upload main images
            const mainNewUrls = await uploadFiles(newFiles['main'] || [], 'main');
            const finalMain = [...(imagesByTab['main'] || []), ...mainNewUrls];

            // Upload color images
            const finalColors = await Promise.all(form.colors.map(async (c, i) => {
                const colorNewUrls = await uploadFiles(newFiles[i] || [], `color-${i}`);
                return { name: c.name, images: [...(imagesByTab[i] || []), ...colorNewUrls] };
            }));

            const payload = {
                name: form.name,
                category: form.category,
                price: parseFloat(form.price),
                description: form.description,
                images: finalMain,
                colors: finalColors,
                active: true,
            };

            let error;
            if (product?.id) {
                ({ error } = await supabase.from('products').update(payload).eq('id', product.id));
            } else {
                ({ error } = await supabase.from('products').insert(payload));
            }

            if (error) throw error;
            if (onSaved) onSaved();
            if (onClose) onClose();
        } catch (err) {
            alert('Error saving to cloud: ' + err.message);
        }
        setSaving(false);
    };

    const currentImages = imagesByTab[activeTab] || [];
    const currentNewFiles = newFiles[activeTab] || [];

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 100000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ background: 'white', borderRadius: '30px', width: '100%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto', padding: '3rem', position: 'relative', boxShadow: '0 40px 80px rgba(0,0,0,0.2)' }}>
                {/* Close Button styling fixed to be cleaner */}
                <button onClick={onClose} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: 0.5, transition: '0.2s' }} onMouseOver={e=>e.currentTarget.style.opacity=1} onMouseOut={e=>e.currentTarget.style.opacity=0.5}>
                    <X size={28} color="#000" />
                </button>

                <h2 style={{ color: '#B35D7F', fontSize: '1.8rem', fontWeight: 900, marginBottom: '2rem' }}>{product ? 'Edit Product' : 'New Product'}</h2>

                <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: '0.85fr 1.15fr', gap: '3.5rem' }}>
                    {/* Left: Media */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                            <button type="button" onClick={() => setActiveTab('main')} style={tabBtn(activeTab === 'main')}>Main Photos</button>
                            {form.colors.map((c, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '2px', background: activeTab === i ? '#B35D7F' : '#f0f0f0', borderRadius: '50px', paddingRight: '8px' }}>
                                    <button type="button" onClick={() => setActiveTab(i)} style={{ ...tabBtn(activeTab === i), background: 'transparent', color: activeTab === i ? 'white' : '#666', paddingRight: '4px' }}>{c.name}</button>
                                    <button type="button" onClick={() => removeColor(i)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: activeTab === i ? 'rgba(255,255,255,0.7)' : '#999', display: 'flex', alignItems: 'center', padding: '4px' }}><X size={14}/></button>
                                </div>
                            ))}
                            <button type="button" onClick={addColor} style={{ background: 'transparent', border: '1px dashed #B35D7F', borderRadius: '50px', padding: '0.4rem 0.8rem', color: '#B35D7F', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}><Palette size={14}/> Add Colour</button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                            {currentImages.map((url, i) => (
                                <div key={i} style={{ position: 'relative', aspectRatio: '1', borderRadius: '16px', overflow: 'hidden', border: '1px solid #eee' }}>
                                    {url.startsWith('/') || url.startsWith('http') ? <img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Upload" /> : <div style={{width:'100%',height:'100%',background:'#f8f8f8'}}></div>}
                                    <button type="button" onClick={() => removeExisting(activeTab, url)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(255,255,255,0.9)', color: '#ff4757', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}><X size={14}/></button>
                                </div>
                            ))}
                            {/* Display preview image for new files correctly */}
                            {currentNewFiles.map((f, i) => (
                                <div key={i} style={{ position: 'relative', aspectRatio: '1', borderRadius: '16px', overflow: 'hidden', border: '2px solid #B35D7F' }}>
                                    <img src={f.preview} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Preview" />
                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(179,93,127,0.8)', color: 'white', fontSize: '0.6rem', padding: '4px', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                                    <button type="button" onClick={() => removeNew(activeTab, i)} style={{ position: 'absolute', top: '8px', right: '8px', background: '#B35D7F', color: 'white', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={14}/></button>
                                </div>
                            ))}
                            <label style={{ aspectRatio: '1', border: '2px dashed #ccc', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#fafafa', gap: '8px', transition: '0.2s' }} onMouseOver={e=>e.currentTarget.style.borderColor='#B35D7F'} onMouseOut={e=>e.currentTarget.style.borderColor='#ccc'}>
                                <Camera size={26} color="#B35D7F" />
                                <span style={{ fontSize: '0.75rem', color: '#666', fontWeight: 700 }}>ADD PHOTO</span>
                                <input type="file" multiple hidden accept="image/*" onChange={e => addFiles(e, activeTab)} />
                            </label>
                        </div>
                    </div>

                    {/* Right: Details */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                            <label style={labelStyle}>Product Name</label>
                            <input required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="E.g. Daisy Chiffon Claw" style={inputStyle} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={labelStyle}>Price (₹)</label>
                                <input required type="number" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} style={inputStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Category</label>
                                <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))} style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}>
                                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label style={labelStyle}>Description</label>
                            <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={4} placeholder="Tell the story behind this piece..." style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto', paddingTop: '1rem' }}>
                            <button type="submit" disabled={saving} style={{ flex: 1, padding: '1rem', background: '#B35D7F', color: 'white', border: 'none', borderRadius: '50px', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', opacity: saving ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', boxShadow: '0 8px 24px rgba(179, 93, 127, 0.3)' }}>
                                <Save size={18} /> {saving ? 'Saving to Cloud...' : 'Publish'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

const inputStyle = {
    width: '100%',
    padding: '0.9rem 1.2rem',
    borderRadius: '16px',
    border: '1.5px solid #eaeaea',
    outline: 'none',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    background: '#fcfcfc',
    boxSizing: 'border-box',
    transition: '0.2s',
};

const labelStyle = {
    display: 'block',
    marginBottom: '0.4rem',
    fontWeight: 700,
    fontSize: '0.75rem',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
};

const tabBtn = (active) => ({
    padding: '0.5rem 1rem',
    borderRadius: '50px',
    border: 'none',
    background: active ? '#B35D7F' : '#f0f0f0',
    color: active ? 'white' : '#666',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.8rem',
    transition: 'all 0.2s',
    margin: 0
});
