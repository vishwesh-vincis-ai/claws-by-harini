import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingBag, MessageCircle, ChevronRight, Minus, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function ProductPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState('');
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    window.scrollTo(0, 0);
    supabase.from('products').select('*').eq('id', id).single().then(({ data }) => {
        if (data) {
            setProduct(data);
            setActiveImg(data.images?.[0] || '');
            setSelectedColor(data.colors?.[0] || null);
        }
        setLoading(false);
    });
  }, [id]);

  if (!product && loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif', color: '#B35D7F' }}>Loading Claws...</div>;
  if (!product) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif' }}>Product not found.</div>;

  const handleAddToCart = () => {
    addToCart(product, selectedColor?.name || selectedColor, quantity);
  };

  const directWhatsApp = () => {
    const colorName = selectedColor?.name || selectedColor || '';
    const msg = encodeURIComponent(`Hi! I'd like to order: ${quantity}x ${product.name} (${colorName}). Price: ₹${product.price * quantity}`);
    window.open(`https://wa.me/919789451074?text=${msg}`, '_blank');
  };

  return (
    <div className="product-page-wrapper" style={{ paddingTop: '10rem', minHeight: '100vh', background: '#fff' }}>
      <div className="container">
        <div className="breadcrumbs" style={{ marginBottom: '2rem', display: 'flex', gap: '0.5rem', alignItems: 'center', opacity: 0.6, fontSize: '0.9rem' }}>
          <Link to="/">Home</Link> <ChevronRight size={14}/> 
          <span>{product.category}</span> <ChevronRight size={14}/>
          <span style={{ color: '#B35D7F', fontWeight: 600 }}>{product.name}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', marginBottom: '6rem' }} className="mobile-stack">
          <div className="product-gallery">
            <div className="main-image-wrap" style={{ borderRadius: '30px', overflow: 'hidden', background: '#F8F4FF', marginBottom: '1.5rem', aspectRatio: '1', border: '1px solid #eee' }}>
              <img src={activeImg} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {product.images?.map((img, i) => (
                <div key={i} onClick={() => setActiveImg(img)} style={{ width: '80px', height: '80px', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', border: activeImg === img ? '2px solid #B35D7F' : '1px solid #eee' }}>
                  <img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </div>

          <div className="product-info-panel">
            <h1 className="heading-lg" style={{ marginBottom: '0.5rem', color: '#B35D7F' }}>{product.name}</h1>
            <p className="product-price" style={{ fontSize: '2rem', marginBottom: '1.5rem', color: '#B35D7F' }}>₹{product.price}</p>
            <p style={{ opacity: 0.8, marginBottom: '2rem', fontSize: '1.1rem' }}>{product.description}</p>

            {product.colors?.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ marginBottom: '0.8rem' }}>Select Color</h4>
                <div style={{ display: 'flex', gap: '1rem' }}>
                   {product.colors.map((c, i) => (
                     <button key={i} onClick={() => {
                       setSelectedColor(c);
                       if (c.images?.[0]) setActiveImg(c.images[0]);
                     }} style={{ padding: '0.5rem 1rem', borderRadius: '50px', background: selectedColor === c ? '#B35D7F' : '#eee', color: selectedColor === c ? 'white' : 'black', border: 'none', cursor: 'pointer' }}>
                       {typeof c === 'string' ? c : c.name}
                     </button>
                   ))}
                </div>
              </div>
            )}

            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <h4>Quantity</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#f8f8f8', padding: '0.5rem 1rem', borderRadius: '50px' }}>
                <button onClick={() => setQuantity(q => Math.max(1, q-1))}><Minus size={16}/></button>
                <span style={{ fontWeight: 600 }}>{quantity}</span>
                <button onClick={() => setQuantity(q => q+1)}><Plus size={16}/></button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-pink" style={{ flex: 1, background: '#B35D7F' }} onClick={handleAddToCart}>
                <ShoppingBag size={20} /> Add to Cart
              </button>
              <button className="btn" style={{ flex: 1, backgroundColor: '#8E7CC3', color: 'white' }} onClick={directWhatsApp}>
                <MessageCircle size={20} /> WhatsApp Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
