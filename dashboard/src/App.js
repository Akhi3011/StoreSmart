import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import LiveOrders from './pages/LiveOrders';
import NewBill from './pages/NewBill';
import PriceManagement from './pages/PriceManagement';
import CustomerManagement from './pages/CustomerManagement';
import OrderHistory from './pages/OrderHistory';
import DailySummary from './pages/DailySummary';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return children;
}

function Layout({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const isLogin = location.pathname === '/';
  if (!user || isLogin) return children;
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={{
        marginLeft: 'var(--sidebar-width)',
        flex: 1,
        minHeight: '100vh',
        background: 'var(--bg-primary)',
      }}>
        {children}
      </main>
    </div>
  );
}

function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/orders" element={
          <ProtectedRoute><LiveOrders /></ProtectedRoute>
        } />
        <Route path="/new-bill" element={
          <ProtectedRoute><NewBill /></ProtectedRoute>
        } />
        <Route path="/prices" element={
          <ProtectedRoute><PriceManagement /></ProtectedRoute>
        } />
        <Route path="/customers" element={
          <ProtectedRoute><CustomerManagement /></ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute><OrderHistory /></ProtectedRoute>
        } />
        <Route path="/summary" element={
          <ProtectedRoute><DailySummary /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e2130',
              color: '#ffffff',
              border: '1px solid #2a2d3e',
              fontSize: '13px',
            },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}