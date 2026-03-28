import React, { createContext, useContext, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Camera } from 'lucide-react';

const ADMIN_USER = import.meta.env.VITE_ADMIN_USER || 'vish';
const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASSWORD || '123';

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('cms_logged_in'));
  const [editMode, setEditMode] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const login = (user, pass) => {
    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      localStorage.setItem('cms_logged_in', '1');
      setIsLoggedIn(true);
      setEditMode(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('cms_logged_in');
    setIsLoggedIn(false);
    setEditMode(false);
  };

  const triggerRefresh = () => setRefreshKey(k => k + 1);

  return (
    <AdminContext.Provider value={{ isLoggedIn, editMode, setEditMode, login, logout, refreshKey, triggerRefresh }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);

// ── Editable text block — click to edit, saves to Supabase ──────────────────
export const Editable = ({ sectionKey, children, initialValue }) => {
  const { editMode, triggerRefresh } = useAdmin();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue || '');
  const [saving, setSaving] = useState(false);

  if (!editMode) return children;

  const handleSave = async (e) => {
    e.stopPropagation();
    setSaving(true);
    await supabase.from('content_blocks').upsert({
      section_key: sectionKey, content_type: 'text', value
    }, { onConflict: 'section_key' });
    setSaving(false);
    setIsEditing(false);
    triggerRefresh();
  };

  return (
    <div
      style={{ position: 'relative', border: '2px dashed #B35D7F', borderRadius: '8px', cursor: 'pointer', padding: '4px' }}
      onClick={() => !isEditing && setIsEditing(true)}
    >
      <div style={{ position: 'absolute', top: '-12px', right: '-12px', background: '#B35D7F', color: 'white', fontSize: '0.65rem', padding: '2px 8px', borderRadius: '40px', fontWeight: 700, zIndex: 10 }}>EDIT</div>
      {isEditing && (
        <div style={{ position: 'absolute', top: 0, left: 0, background: 'white', zIndex: 1000, padding: '1rem', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', borderRadius: '16px', minWidth: '320px', width: '100%' }} onClick={e => e.stopPropagation()}>
          <textarea value={value} onChange={e => setValue(e.target.value)} style={{ width: '100%', minHeight: '120px', border: '1px solid #eee', padding: '0.8rem', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.95rem', resize: 'vertical', boxSizing: 'border-box' }} autoFocus />
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.8rem' }}>
            <button onClick={handleSave} disabled={saving} style={{ background: '#B35D7F', color: 'white', border: 'none', padding: '0.6rem 1.4rem', borderRadius: '50px', fontWeight: 700, cursor: 'pointer', flex: 1 }}>{saving ? 'Saving...' : '✓ Save Live'}</button>
            <button onClick={() => setIsEditing(false)} style={{ background: '#eee', border: 'none', padding: '0.6rem 1rem', borderRadius: '50px', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}
      {children}
    </div>
  );
};

// ── Editable image — hover to replace, uploads to Supabase Storage ──────────
export const EditableImage = ({ sectionKey, children }) => {
  const { editMode, triggerRefresh } = useAdmin();
  const [uploading, setUploading] = useState(false);

  if (!editMode) return children;

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const path = `content/${sectionKey}-${Date.now()}.${file.name.split('.').pop()}`;
    const { error: uploadErr } = await supabase.storage.from('product-images').upload(path, file);
    if (!uploadErr) {
      const { data } = supabase.storage.from('product-images').getPublicUrl(path);
      await supabase.from('content_blocks').upsert({ section_key: sectionKey, content_type: 'image', value: data.publicUrl }, { onConflict: 'section_key' });
      triggerRefresh();
    } else {
      alert('Image bucket not set up yet. Go to Supabase → Storage → Create bucket named "product-images" (public).');
    }
    setUploading(false);
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 'inherit' }}>
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(179,93,127,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '0.3s', cursor: 'pointer', zIndex: 10, borderRadius: 'inherit' }}
        className="img-edit-overlay"
        onClick={() => document.getElementById(`upload-${sectionKey}`).click()}
      >
        <Camera color="white" size={36} />
        <span style={{ color: 'white', fontWeight: 700, fontSize: '0.85rem', marginTop: '8px' }}>{uploading ? 'Uploading...' : 'Change Image'}</span>
        <input id={`upload-${sectionKey}`} type="file" hidden accept="image/*" onChange={handleUpload} />
      </div>
      {children}
      <style>{`.img-edit-overlay:hover { opacity: 1 !important; }`}</style>
    </div>
  );
};
