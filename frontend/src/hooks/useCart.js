import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  openCart,
  toggleCart,
  selectCartItems,
  selectCartCount,
  selectCartSubtotal,
  selectCartOpen,
} from '../store/slices/cartSlice';
import { calcCartTotals } from '../utils/formatters';

export function useCart() {
  const dispatch = useDispatch();
  const items    = useSelector(selectCartItems);
  const count    = useSelector(selectCartCount);
  const subtotal = useSelector(selectCartSubtotal);
  const isOpen   = useSelector(selectCartOpen);
  const totals   = calcCartTotals(items);

  const add = (item, quantity = 1, selectedCustomizations = {}) => {
    dispatch(addToCart({ ...item, selectedCustomizations, quantity }));
    dispatch(openCart());
    toast.success(`${item.name} added!`);
  };

  const remove = (cartKey) => {
    dispatch(removeFromCart(cartKey));
  };

  const setQty = (cartKey, quantity) => {
    dispatch(updateQuantity({ cartKey, quantity }));
  };

  const empty = () => {
    dispatch(clearCart());
  };

  const toggle = () => {
    dispatch(toggleCart());
  };

  const isInCart = (itemId) => items.some((i) => i._id === itemId);

  return {
    items,
    count,
    subtotal,
    isOpen,
    totals,
    add,
    remove,
    setQty,
    empty,
    toggle,
    isInCart,
  };
}
