import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (item) => {
    setCartItems((prev) => {
      // Check if item already in cart
      const existing = prev.find((i) => i.itemCode === item.itemCode);
      if (existing) {
        // Increase quantity
        return prev.map((i) =>
          i.itemCode === item.itemCode ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        return [...prev, { ...item, quantity: 1 }];
      }
    });
  };

  const removeFromCart = (itemCode) => {
    setCartItems((prev) => prev.filter((item) => item.itemCode !== itemCode));
  };

  const updateQuantity = (itemCode, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemCode);
      return;
    }

    if (newQuantity > 99) {
      return; // Prevent unreasonable quantities
    }

    setCartItems((prev) =>
      prev.map((item) =>
        item.itemCode === itemCode ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const incrementQuantity = (itemCode) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.itemCode === itemCode && item.quantity < 99
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decrementQuantity = (itemCode) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.itemCode === itemCode && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider 
      value={{ 
        cartItems, 
        addToCart, 
        removeFromCart, 
        clearCart,
        updateQuantity,
        incrementQuantity,
        decrementQuantity
      }}
    >
      {children}
    </CartContext.Provider>
  );
}; 