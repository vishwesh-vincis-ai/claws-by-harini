import React from 'react';
import { ShoppingBag, X, Plus, Minus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const { 
    cart, 
    cartCount, 
    cartTotal, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart,
    sendWhatsAppOrder
  } = useCart();

  const handleNavClick = (e, id) => {
    // If we are already on home, scroll. If not, the Link will take us there.
    if (window.location.pathname === '/') {
        e.preventDefault();
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    }
  };

  return (
    <>
      <div className="navbar-container">
        <nav className="navbar">
          <Link to="/" className="nav-logo">
            <span className="gradient-text">Claws by Harini</span>
          </Link>

          <div className="nav-links">
            <a href="/#top" onClick={(e) => handleNavClick(e, 'top')} className="nav-link">Home</a>
            <a href="/#about" onClick={(e) => handleNavClick(e, 'about')} className="nav-link">About</a>
            <a href="/#hair-claws" onClick={(e) => handleNavClick(e, 'hair-claws')} className="nav-link">Hair Claws</a>
            <a href="/#claw-boxes" onClick={(e) => handleNavClick(e, 'claw-boxes')} className="nav-link">Claw Boxes</a>
            <a href="/#gift-hampers" onClick={(e) => handleNavClick(e, 'gift-hampers')} className="nav-link">Hampers</a>
          </div>

          <div className="nav-cart" onClick={() => setIsCartOpen(true)}>
            <ShoppingBag size={24} color="#F2A7C3" />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </div>
        </nav>
      </div>

      {/* Cart Drawer */}
      <div className={`cart-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)}></div>
      <div className={`cart-drawer ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h3 className="heading-md" style={{ marginBottom: 0 }}>Your Bag</h3>
          <button onClick={() => setIsCartOpen(false)}><X size={24} /></button>
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <p>Your bag is empty.</p>
              <button onClick={() => setIsCartOpen(false)} className="btn btn-pink" style={{ marginTop: '1rem' }}>Shop Now</button>
            </div>
          ) : (
            cart.map(item => (
              <div key={`${item.id}-${item.color}`} className="cart-item">
                <img src={item.images[0]} alt={item.name} className="cart-item-img" />
                <div className="cart-item-info">
                  <h4 className="cart-item-name">{item.name}</h4>
                  <p className="cart-item-meta">Color: {item.color}</p>
                  <p className="product-price" style={{ marginBottom: '0.5rem' }}>₹{item.price}</p>
                  
                  <div className="cart-item-controls">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <button className="qty-btn" onClick={() => updateQuantity(item.id, item.color, -1)}><Minus size={14}/></button>
                      <span style={{ fontWeight: 600 }}>{item.quantity}</span>
                      <button className="qty-btn" onClick={() => updateQuantity(item.id, item.color, 1)}><Plus size={14}/></button>
                    </div>
                    <button onClick={() => removeFromCart(item.id, item.color)} style={{ color: '#ff6b6b' }}><Trash2 size={18}/></button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Subtotal</span>
              <span>₹{cartTotal}</span>
            </div>
            <button className="btn btn-pink" style={{ width: '100%' }} onClick={sendWhatsAppOrder}>
              Place Order on WhatsApp
            </button>
          </div>
        )}
      </div>
    </>
  );
}
