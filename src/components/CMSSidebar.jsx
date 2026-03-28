import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import {
  Edit3, LogOut, Package, Plus, CheckCircle,
  Eye, ChevronRight, X, Save, Camera
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import ProductModal from './ProductModal';

const SIDEBAR_WIDTH = 280;

export default function CMSSidebar() {
  const { isLoggedIn, editMode, setEditMode, logout, triggerRefresh } = useAdmin();
  const navigate = useNavigate();
  const [showAddModal, setShowAddModal] = useState(false);

  if (!isLoggedIn) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* ── Sidebar ─────────────────────────────────────────────────── */}
      <div style={{
        position: 'fixed', left: 0, top: 0, height: '100vh', width: `${SIDEBAR_WIDTH}px`,
        background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(24px)',
        zIndex: 99999, display: 'flex', flexDirection: 'column',
        borderRight: '1px solid rgba(179,93,127,0.15)',
        boxShadow: '4px 0 40px rgba(179,93,127,0.08)',
        fontFamily: 'Inter, sans-serif',
      }}>

        {/* Header */}
        <div style={{ padding: '2rem 1.8rem 1.5rem', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.3rem' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 3px rgba(34,197,94,0.2)' }} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Admin Active</span>
          </div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 900, color: '#B35D7F', margin: 0 }}>Claws CMS</h2>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.8rem', opacity: 0.45 }}>Editing the live website</p>
        </div>

        {/* Actions */}
        <div style={{ padding: '1.5rem 1.2rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1, overflowY: 'auto' }}>

          {/* Edit Mode Toggle */}
          <button
            onClick={() => setEditMode(!editMode)}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              width: '100%', padding: '0.9rem 1.2rem', borderRadius: '16px',
              border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem',
              background: editMode ? 'linear-gradient(135deg, #B35D7F, #d4849e)' : '#f5f5f5',
              color: editMode ? 'white' : '#555',
              boxShadow: editMode ? '0 8px 24px rgba(179,93,127,0.3)' : 'none',
              transition: 'all 0.3s',
            }}
          >
            {editMode ? <CheckCircle size={18} /> : <Edit3 size={18} />}
            {editMode ? 'Edit Mode ON' : 'Enable Editing'}
          </button>

          {editMode && (
            <div style={{ background: '#FDF7F9', borderRadius: '12px', padding: '0.9rem 1rem', fontSize: '0.8rem', color: '#B35D7F', fontWeight: 500, lineHeight: 1.5 }}>
              💡 Click any <strong>text</strong> or <strong>image</strong> on the site to edit it. Click <strong>EDIT</strong> on product cards to update them.
            </div>
          )}

          <div style={{ margin: '0.8rem 0 0.4rem', fontSize: '0.7rem', fontWeight: 800, opacity: 0.3, textTransform: 'uppercase', letterSpacing: '2px', paddingLeft: '0.4rem' }}>Products</div>

          {/* Add Product */}
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              width: '100%', padding: '0.9rem 1.2rem', borderRadius: '16px',
              border: '2px dashed rgba(179,93,127,0.3)', background: '#FDF7F9',
              color: '#B35D7F', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem',
            }}
          >
            <Plus size={18} /> Add New Product
          </button>

          {/* View Site */}
          <a
            href="/"
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '0.9rem 1.2rem', borderRadius: '16px',
              border: 'none', background: '#f5f5f5',
              color: '#555', textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem',
            }}
          >
            <Eye size={18} /> View Live Site
          </a>
        </div>

        {/* Footer */}
        <div style={{ padding: '1.2rem', borderTop: '1px solid #f0f0f0' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              width: '100%', padding: '0.9rem 1.2rem', borderRadius: '16px',
              border: '1px solid #eee', background: 'white',
              cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', color: '#999',
            }}
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <ProductModal
          product={null}
          onClose={() => setShowAddModal(false)}
          onSaved={() => { setShowAddModal(false); triggerRefresh(); }}
        />
      )}
    </>
  );
}
