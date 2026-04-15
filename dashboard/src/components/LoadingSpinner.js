import React from 'react';

export default function LoadingSpinner({ size = 24, color = '#6c63ff' }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center',
      alignItems: 'center', padding: '40px' }}>
      <div style={{
        width: size,
        height: size,
        border: `2px solid rgba(108,99,255,0.2)`,
        borderTopColor: color,
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}