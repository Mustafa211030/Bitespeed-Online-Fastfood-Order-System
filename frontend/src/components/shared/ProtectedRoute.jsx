import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { selectIsAuthenticated, selectIsAdmin } from '../../store/slices/authSlice';
import { setAuthModal } from '../../store/slices/uiSlice';

/**
 * Redirects unauthenticated users to home (and opens login modal).
 */
export function ProtectedRoute({ children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const dispatch = useDispatch();
  const location = useLocation();

  if (!isAuthenticated) {
    dispatch(setAuthModal('login'));
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return children;
}

/**
 * Redirects non-admins away from admin routes.
 */
export function AdminRoute({ children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);

  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (!isAdmin)          return <Navigate to="/" replace />;

  return children;
}
