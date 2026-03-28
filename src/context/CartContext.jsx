import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from cookies on mount
  useEffect(() => {
    const savedCart = Cookies.get('claws-cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart cookie", e);
      }
    }
  }, []);

  // Save cart to cookies whenever it changes
  useEffect(() => {
    Cookies.set('claws-cart', JSON.stringify(cart), { expires: 7 });
  }, [cart]);

  const addToCart = (product, color = 'Default', quantity = 1) => {
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(
        item => item.id === product.id && item.color === color
      );

      if (existingItemIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingItemIndex].quantity += quantity;
        return newCart;
      }

      return [...prevCart, { ...product, color, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId, color) => {
    setCart(prevCart => prevCart.filter(item => !(item.id === productId && item.color === color)));
  };

  const updateQuantity = (productId, color, delta) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.id === productId && item.color === color) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getWhatsAppMessage = () => {
    const itemsList = cart.map(item => `${item.quantity}x ${item.name} (${item.color}) - ₹${item.price * item.quantity}`).join(', ');
    return `Hi! I'd like to order: ${itemsList}. Total: ₹${cartTotal}`;
  };

  const sendWhatsAppOrder = () => {
    const message = encodeURIComponent(getWhatsAppMessage());
    window.open(`https://wa.me/919789451074?text=${message}`, '_blank');
  };

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      cartTotal, 
      cartCount,
      isCartOpen,
      setIsCartOpen,
      sendWhatsAppOrder
    }}>
      {children}
    </CartContext.Provider>
  );
};
