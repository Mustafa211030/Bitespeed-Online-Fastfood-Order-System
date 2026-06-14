import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { setCredentials, clearCredentials, selectCurrentUser, selectIsAuthenticated, selectIsAdmin } from '../store/slices/authSlice';
import { useLoginMutation, useRegisterMutation, useLogoutMutation } from '../store/slices/authSlice';
import { clearCart } from '../store/slices/cartSlice';
import { setAuthModal } from '../store/slices/uiSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);

  const [loginMutation, { isLoading: isLoggingIn }] = useLoginMutation();
  const [registerMutation, { isLoading: isRegistering }] = useRegisterMutation();
  const [logoutMutation] = useLogoutMutation();

  const login = async (credentials) => {
    try {
      const res = await loginMutation(credentials).unwrap();
      dispatch(setCredentials(res.data.user));
      dispatch(setAuthModal(null));
      toast.success(`Welcome back, ${res.data.user.name.split(' ')[0]}! 🍔`);
      if (res.data.user.role === 'admin') navigate('/admin');
      return true;
    } catch (err) {
      toast.error(err?.data?.message || 'Login failed');
      return false;
    }
  };

  const register = async (data) => {
    try {
      const res = await registerMutation(data).unwrap();
      dispatch(setCredentials(res.data.user));
      dispatch(setAuthModal(null));
      toast.success('Account created! Welcome to BiteSpeed 🎉');
      return true;
    } catch (err) {
      toast.error(err?.data?.message || 'Registration failed');
      return false;
    }
  };

  const logout = async () => {
    try {
      await logoutMutation().unwrap();
    } finally {
      dispatch(clearCredentials());
      dispatch(clearCart());
      navigate('/');
      toast.success('Logged out successfully');
    }
  };

  return { user, isAuthenticated, isAdmin, login, register, logout, isLoggingIn, isRegistering };
};
