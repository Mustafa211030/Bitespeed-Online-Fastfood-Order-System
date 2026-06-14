import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useGetMeQuery } from './store/slices/authSlice';
import { setCredentials } from './store/slices/authSlice';
import { ProtectedRoute, AdminRoute } from './components/shared/ProtectedRoute';

// Layouts
import CustomerLayout from './components/shared/CustomerLayout';
import AdminLayout    from './components/admin/AdminLayout';

// Customer Pages
import HomePage          from './pages/customer/HomePage';
import MenuPage          from './pages/customer/MenuPage';
import CartPage          from './pages/customer/CartPage';
import CheckoutPage      from './pages/customer/CheckoutPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import DashboardPage     from './pages/customer/DashboardPage';
import OrderHistoryPage  from './pages/customer/OrderHistoryPage';

// Item detail (lives in components but acts as a page)
import ItemDetailPage from './components/customer/ItemDetailPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminOrdersPage    from './pages/admin/AdminOrdersPage';
import AdminMenuPage      from './pages/admin/AdminMenuPage';
import AdminUsersPage     from './pages/admin/AdminUsersPage';
import AdminReviewsPage   from './pages/admin/AdminReviewsPage';

// Shared overlays (rendered outside the route tree so they persist)
import AuthModal    from './components/shared/AuthModal';
import CartDrawer   from './components/customer/CartDrawer';
import QuickViewModal from './components/customer/QuickViewModal';
import LoadingScreen  from './components/shared/LoadingScreen';

export default function App() {
  const dispatch = useDispatch();
  const { data, isLoading } = useGetMeQuery(undefined, {
    // Silently try to restore session on first load; errors are fine
    skip: false,
  });

  useEffect(() => {
    if (data?.data?.user) {
      dispatch(setCredentials(data.data.user));
    }
  }, [data, dispatch]);

  if (isLoading) return <LoadingScreen />;

  return (
    <>
      {/* Global overlays */}
      <AuthModal />
      <CartDrawer />
      <QuickViewModal />

      <Routes>
        {/* ── Customer ── */}
        <Route element={<CustomerLayout />}>
          <Route path="/"                    element={<HomePage />} />
          <Route path="/menu"                element={<MenuPage />} />
          <Route path="/menu/:id"            element={<ItemDetailPage />} />
          <Route path="/cart"                element={<CartPage />} />
          <Route path="/checkout"            element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/orders/:id/track"    element={<ProtectedRoute><OrderTrackingPage /></ProtectedRoute>} />
          <Route path="/orders"              element={<ProtectedRoute><OrderHistoryPage /></ProtectedRoute>} />
          <Route path="/dashboard"           element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        </Route>

        {/* ── Admin ── */}
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index          element={<AdminDashboardPage />} />
          <Route path="orders"  element={<AdminOrdersPage />} />
          <Route path="menu"    element={<AdminMenuPage />} />
          <Route path="users"   element={<AdminUsersPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
        </Route>

        {/* ── Fallback ── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
