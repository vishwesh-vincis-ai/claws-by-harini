import React, { useEffect, useState } from 'react';
import HeroClaws from '../components/HeroClaws';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { supabase } from '../lib/supabase';
import { useAdmin, Editable, EditableImage } from '../context/AdminContext';
import ProductCard from '../components/ProductCard';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const [products, setProducts] = useState([]);
  const [content, setContent] = useState({
    about_text: 'At Claws by Harini, we believe that your hair accessories should be as multifaceted as you are.',
    about_image: '/images/hero-claw.png',
  });
  const { refreshKey } = useAdmin();

  useEffect(() => {
    // Fetch products
    supabase.from('products').select('*').eq('active', true).order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setProducts(data); });

    // Fetch content
    supabase.from('content_blocks').select('section_key,value').in('section_key', ['about_text', 'about_image'])
      .then(({ data }) => {
        if (data) {
          const map = Object.fromEntries(data.map(r => [r.section_key, r.value]));
          setContent(prev => ({ ...prev, ...map }));
        }
      });

    setTimeout(() => ScrollTrigger.refresh(), 1000);
    return () => ScrollTrigger.getAll().forEach(st => st.kill());
  }, [refreshKey]);

  return (
    <div className="home-page" style={{ background: '#FFFFFF', overflowX: 'hidden' }}>
      <HeroClaws />

      {/* About Section */}
      <section className="section" id="about" style={{ padding: '10rem 0', background: '#FDF7F9', zIndex: 1, position: 'relative' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '5rem', alignItems: 'center' }} className="mobile-stack">
            <div className="reveal">
              <h2 className="heading-lg italic" style={{ color: '#B35D7F', marginBottom: '2.5rem' }}>The Story Behind The Snap</h2>
              <Editable sectionKey="about_text" initialValue={content.about_text}>
                <div style={{ fontSize: '1.2rem', lineHeight: 1.7, color: '#333' }}>
                  {content.about_text}
                </div>
              </Editable>
            </div>
            <div className="reveal shadow-glow" style={{ borderRadius: '40px' }}>
              <EditableImage sectionKey="about_image">
                 <img src={content.about_image} style={{ width: '100%', borderRadius: '40px' }} alt="About Claws by Harini" />
              </EditableImage>
            </div>
          </div>
        </div>
      </section>

      {/* Product Sections */}
      <ProductsSection id="hair-claws" title="Hair Claws" products={products.filter(p => p.category === 'Hair Claws')} />
      <ProductsSection id="claw-boxes" title="Claw Boxes" products={products.filter(p => p.category === 'Claw Boxes')} background="#F8F4FF" />
      <ProductsSection id="gift-hampers" title="Gift Hampers" products={products.filter(p => p.category === 'Gift Hampers')} />
    </div>
  );
}

const ProductsSection = ({ id, title, products, background = '#FFFFFF' }) => (
  <section id={id} className="section" style={{ padding: '8rem 0', background }}>
    <div className="container">
      <div className="text-center" style={{ marginBottom: '4rem' }}>
        <h2 className="heading-lg italic"><span className="gradient-text">{title}</span></h2>
      </div>
      <div className="grid-3" style={{ gap: '2rem' }}>
        {products.length === 0 && (
          <p style={{ opacity: 0.4, gridColumn: '1/-1', textAlign: 'center', padding: '3rem' }}>
            No products yet — add them from the admin panel.
          </p>
        )}
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  </section>
);


