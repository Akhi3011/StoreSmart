import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/orders', label: 'Live Orders', icon: '🛒' },
  { path: '/new-bill', label: 'New Bill', icon: '➕' },
  { path: '/prices', label: 'Price List', icon: '💰' },
  { path: '/customers', label: 'Customers', icon: '👥' },
  { path: '/history', label: 'Order History', icon: '📋' },
  { path: '/summary', label: 'Daily Summary', icon: '📊' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{
      width: 'var(--sidebar-width)',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
    }}>
      {/* Brand */}
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{
          fontSize: '18px',
          fontWeight: '700',
          color: 'var(--accent)',
          letterSpacing: '-0.3px',
        }}>
          KiranaFlow
        </div>
        <div style={{
          fontSize: '11px',
          color: 'var(--text-muted)',
          marginTop: '3px',
        }}>
          Rajesh Kirana Stores
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
        {navItems.map(({ path, label, icon }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '11px 20px',
                background: isActive ? 'var(--accent-light)' : 'transparent',
                border: 'none',
                borderLeft: isActive
                  ? '3px solid var(--accent)'
                  : '3px solid transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: isActive ? '600' : '400',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'var(--bg-hover)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              <span style={{ fontSize: '16px' }}>{icon}</span>
              {label}
            </button>
          );
        })}
      </nav>

      {/* User + logout */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{
          fontSize: '13px',
          fontWeight: '500',
          color: 'var(--text-primary)',
        }}>
          {user?.name}
        </div>
        <div style={{
          fontSize: '11px',
          color: 'var(--text-muted)',
          marginBottom: '12px',
          textTransform: 'capitalize',
        }}>
          {user?.role}
        </div>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'transparent',
            border: '1px solid var(--border-light)',
            color: 'var(--text-secondary)',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            width: '100%',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--red)';
            e.currentTarget.style.color = 'var(--red)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-light)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
}