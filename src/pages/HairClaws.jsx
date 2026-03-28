import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import ProductCard from '../components/ProductCard';
import { useAdmin } from '../context/AdminContext';

export default function HairClaws() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { refreshKey } = useAdmin();

  useEffect(() => {
    supabase.from('products').select('*').eq('category', 'Hair Claws').eq('active', true).then(({ data }) => {
        if (data) setProducts(data);
        setLoading(false);
    });
  }, [refreshKey]);

  return (
    <div className="category-page" style={{ paddingTop: '8rem', paddingBottom: '5rem' }}>
      <div className="container">
        <div className="text-center" style={{ marginBottom: '4rem' }}>
          <h1 className="heading-lg italic"><span className="gradient-text">Hair Claws</span></h1>
          <p className="subtext" style={{ opacity: 0.7 }}>Premium quality hair accessories for every style.</p>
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
