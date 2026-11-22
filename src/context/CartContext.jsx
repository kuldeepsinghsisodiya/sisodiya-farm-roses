import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('sisodiya_rose_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [toastMessage, setToastMessage] = useState(null);
  
  // Tomorrow's date formatted as default delivery date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split('T')[0];
  const [deliveryDate, setDeliveryDate] = useState(defaultDateStr);

  useEffect(() => {
    try {
      localStorage.setItem('sisodiya_rose_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error("Could not persist cart", e);
    }
  }, [cartItems]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage((prev) => (prev && prev.message === message ? null : prev));
    }, 3500);
  };

  const addToCart = (product, quantity = 1, stemLength = null, customNote = '') => {
    const selectedLength = stemLength || product.stemLengthDefault || (product.lengths && product.lengths[0]) || "Standard";
    
    setCartItems(prev => {
      const existingIndex = prev.findIndex(
        item => item.product.id === product.id && item.stemLength === selectedLength
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prev, {
          product,
          quantity,
          stemLength: selectedLength,
          customNote
        }];
      }
    });

    showToast(`Added ${quantity} × ${product.name} to your basket`);
    setIsCartOpen(true);
  };

  const updateQuantity = (productId, stemLength, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId, stemLength);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.product.id === productId && item.stemLength === stemLength
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const removeFromCart = (productId, stemLength) => {
    setCartItems(prev =>
      prev.filter(
        item => !(item.product.id === productId && item.stemLength === stemLength)
      )
    );
    showToast('Item removed from basket', 'info');
  };

  const clearCart = () => {
    setCartItems([]);
    setCouponCode('');
    setDiscountPercent(0);
  };

  const applyCoupon = (code) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'FARM10' || clean === 'FIRSTROSE' || clean === 'RAJASTHAN') {
      setCouponCode(clean);
      setDiscountPercent(10);
      setCouponError('');
      showToast('10% Farm Direct discount applied!');
      return true;
    } else if (clean === 'FRESH15') {
      setCouponCode(clean);
      setDiscountPercent(15);
      setCouponError('');
      showToast('15% Fresh Harvest discount applied!');
      return true;
    } else {
      setCouponError('Invalid code. Try "FIRSTROSE" or "FARM10"');
      return false;
    }
  };

  const removeCoupon = () => {
    setCouponCode('');
    setDiscountPercent(0);
    setCouponError('');
    showToast('Promo code removed', 'info');
  };

  const subtotal = cartItems.reduce((acc, item) => {
    return acc + (item.product.price * item.quantity);
  }, 0);

  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const freeShippingThreshold = 999;
  const shippingFee = subtotal === 0 ? 0 : (subtotal >= freeShippingThreshold ? 0 : 99);
  const total = Math.max(0, subtotal - discountAmount + shippingFee);
  const totalStems = cartItems.reduce((acc, item) => {
    const stems = typeof item.product.stems === 'number' ? item.product.stems : 20;
    return acc + (stems * item.quantity);
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        couponCode,
        discountPercent,
        discountAmount,
        couponError,
        applyCoupon,
        removeCoupon,
        subtotal,
        shippingFee,
        total,
        totalStems,
        freeShippingThreshold,
        deliveryDate,
        setDeliveryDate,
        toastMessage,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
