import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import ProductCard from '../components/ProductCard';
import { useAdmin } from '../context/AdminContext';

export default function ClawBoxes() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { refreshKey } = useAdmin();

  useEffect(() => {
    window.scrollTo(0, 0);
    supabase.from('products').select('*').eq('category', 'Claw Boxes').eq('active', true).then(({ data }) => {
        if (data) setProducts(data);
        setLoading(false);
    });
  }, [refreshKey]);

  return (
    <div className="category-page" style={{ paddingTop: '10rem', paddingBottom: '5rem', background: '#F8F4FF', minHeight: '100vh' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '4rem', alignItems: 'center', marginBottom: '6rem' }} className="mobile-stack">
          <div>
            <h1 className="heading-lg italic" style={{ color: '#B35D7F', marginBottom: '1.5rem' }}>Claw Boxes</h1>
            <p style={{ fontSize: '1.4rem', lineHeight: 1.6, color: '#333' }}>
              The ultimate curated experience. Our <span style={{ color: '#B35D7F', fontWeight: 800 }}>Signature Claw Boxes</span> are designed for those who can't pick just one. 
            </p>
            <p style={{ fontSize: '1.1rem', marginTop: '1.5rem', opacity: 0.8, lineHeight: 1.7 }}>
              Each box features a themed collection of our most-loved claws. These sets offer the best of Harini's handcrafted quality in a beautiful, luxury package.
            </p>
          </div>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '30px', boxShadow: '0 20px 40px rgba(179, 93, 127, 0.08)' }}>
            <img src="/images/box-pastel.png" alt="Curated Box" style={{ width: '100%', height: 'auto' }} />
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
