import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import ProductModal from './ProductModal';

export default function ProductCard({ product, style = {} }) {
  const { editMode, triggerRefresh } = useAdmin();
  const [showModal, setShowModal] = useState(false);

  return (
    <div style={{ position: 'relative', ...style }}>
      <Link to={`/product/${product.id}`} className="product-card-link" style={{ display: 'block' }}>
        <div className="product-card" style={{ background: 'white' }}>
          <div className="product-img-wrap" style={{ background: '#FDF7F9' }}>
            {product.images?.[0]
              ? <img src={product.images[0]} alt={product.name} className="product-img" />
              : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🎀</div>
            }
          </div>
          <div className="product-info text-center">
            <h4 className="product-name">{product.name}</h4>
            <p className="product-price">₹{product.price}</p>
          </div>
        </div>
      </Link>
      
      {editMode && (
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowModal(true); }}
          style={{ position: 'absolute', top: '15px', right: '15px', background: '#B35D7F', color: 'white', borderRadius: '50px', padding: '0.4rem 1.2rem', fontSize: '0.75rem', fontWeight: 700, border: 'none', cursor: 'pointer', zIndex: 10, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
        >
          EDIT
        </button>
      )}

      {showModal && (
          <ProductModal 
            product={product} 
            onClose={() => setShowModal(false)}
            onSaved={() => { setShowModal(false); triggerRefresh(); }} 
          />
      )}
    </div>
  );
}
