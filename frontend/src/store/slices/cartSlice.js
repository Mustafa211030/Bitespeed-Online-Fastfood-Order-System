import { createSlice } from '@reduxjs/toolkit';

const loadCart = () => {
  try { return JSON.parse(localStorage.getItem('bitespeed_cart')) || []; }
  catch { return []; }
};

const saveCart = (items) => {
  try { localStorage.setItem('bitespeed_cart', JSON.stringify(items)); } catch {}
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: loadCart(), isOpen: false },
  reducers: {
    addToCart: (state, { payload }) => {
      const key = `${payload._id}_${JSON.stringify(payload.selectedCustomizations || {})}`;
      const existing = state.items.find(i => i.cartKey === key);
      if (existing) {
        existing.quantity += payload.quantity || 1;
      } else {
        state.items.push({ ...payload, cartKey: key, quantity: payload.quantity || 1 });
      }
      saveCart(state.items);
    },
    removeFromCart: (state, { payload }) => {
      state.items = state.items.filter(i => i.cartKey !== payload);
      saveCart(state.items);
    },
    updateQuantity: (state, { payload: { cartKey, quantity } }) => {
      const item = state.items.find(i => i.cartKey === cartKey);
      if (item) {
        if (quantity <= 0) state.items = state.items.filter(i => i.cartKey !== cartKey);
        else item.quantity = quantity;
      }
      saveCart(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      saveCart([]);
    },
    toggleCart: (state) => { state.isOpen = !state.isOpen; },
    openCart: (state) => { state.isOpen = true; },
    closeCart: (state) => { state.isOpen = false; },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, toggleCart, openCart, closeCart } = cartSlice.actions;
export default cartSlice.reducer;

export const selectCartItems = (state) => state.cart.items;
export const selectCartOpen = (state) => state.cart.isOpen;
export const selectCartCount = (state) => state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
export const selectCartSubtotal = (state) => state.cart.items.reduce((sum, i) => {
  const customExtra = Object.values(i.selectedCustomizations || {}).reduce((s, v) => s + (v.priceModifier || 0), 0);
  return sum + (i.price + customExtra) * i.quantity;
}, 0);
