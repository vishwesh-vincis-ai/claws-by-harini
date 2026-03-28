import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import ProductCard from '../components/ProductCard';
import { useAdmin } from '../context/AdminContext';

export default function GiftHampers() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { refreshKey } = useAdmin();

  useEffect(() => {
    window.scrollTo(0, 0);
    supabase.from('products').select('*').eq('category', 'Gift Hampers').eq('active', true).then(({ data }) => {
        if (data) setProducts(data);
        setLoading(false);
    });
  }, [refreshKey]);

  return (
    <div className="category-page" style={{ paddingTop: '10rem', paddingBottom: '5rem', background: '#FDF7F9', minHeight: '100vh' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: '4rem', alignItems: 'center', marginBottom: '6rem' }} className="mobile-stack">
          <div style={{ background: 'white', padding: '2.5rem', borderRadius: '35px', boxShadow: '0 25px 50px rgba(179, 93, 127, 0.06)' }}>
            <img src="/images/hamper-luxury.png" alt="Luxury Hamper" style={{ width: '100%', height: 'auto' }} />
          </div>
          <div>
            <h1 className="heading-lg italic" style={{ color: '#B35D7F', marginBottom: '1.5rem' }}>Gift Hampers</h1>
            <p style={{ fontSize: '1.5rem', lineHeight: 1.6, color: '#333' }}>
               Elevate the art of gifting. Our <span style={{ color: '#B35D7F', fontWeight: 800 }}>Luxury Hampers</span> are memories in the making.
            </p>
            <p style={{ fontSize: '1.1rem', marginTop: '1.5rem', opacity: 0.8, lineHeight: 1.7 }}>
              Bespoke hampers combine premium hair claws with carefully chosen extras for a complete sensory experience. Every hamper is hand-assembled with attention to detail.
            </p>
          </div>
        </div>

        <div className="grid-3" style={{ gap: '2rem' }}>
          {products.map((product) => (
             <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
