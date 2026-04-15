import React, { useState } from 'react';
import { StatusBadge, CategoryBadge } from './StatusBadge';
import { formatCurrency, formatDate } from '../utils/helpers';
import { updateOrderStatus } from '../api';
import toast from 'react-hot-toast';

export default function OrderCard({ order, customer, onRefresh }) {
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleStatusUpdate = async (newStatus) => {
    setLoading(true);
    try {
      await updateOrderStatus(order.id, newStatus);
      toast.success(`Order #${order.id} marked as ${newStatus}`);
      onRefresh();
    } catch {
      toast.error('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '16px',
      transition: 'border-color 0.15s',
    }}
      onMouseEnter={(e) =>
        e.currentTarget.style.borderColor = 'var(--border-light)'}
      onMouseLeave={(e) =>
        e.currentTarget.style.borderColor = 'var(--border)'}
    >
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '12px',
      }}>
        <div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: 'var(--text-primary)',
            marginBottom: '4px',
          }}>
            {customer?.name || 'Customer'}
            <span style={{
              fontSize: '12px',
              color: 'var(--text-muted)',
              fontWeight: '400',
              marginLeft: '8px',
            }}>
              #{order.id}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <CategoryBadge category={customer?.category || 'retail'} />
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {order.source === 'whatsapp' ? '📱 WhatsApp' : '🏪 Walk-in'}
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <StatusBadge status={order.status} />
          <div style={{
            fontSize: '16px',
            fontWeight: '700',
            color: 'var(--accent)',
            marginTop: '6px',
          }}>
            {formatCurrency(order.total)}
          </div>
        </div>
      </div>

      {/* Time */}
      <div style={{
        fontSize: '11px',
        color: 'var(--text-muted)',
        marginBottom: '12px',
      }}>
        {formatDate(order.created_at)}
      </div>

      {/* Items toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          background: 'var(--bg-hover)',
          border: 'none',
          color: 'var(--text-secondary)',
          fontSize: '12px',
          padding: '6px 12px',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: expanded ? '12px' : '0',
          width: '100%',
          justifyContent: 'space-between',
          cursor: 'pointer',
        }}
      >
        <span>{order.items?.length || 0} items</span>
        <span>{expanded ? '▲' : '▼'}</span>
      </button>

      {/* Items list */}
      {expanded && (
        <div style={{
          background: 'var(--bg-secondary)',
          borderRadius: '8px',
          padding: '10px 12px',
          marginBottom: '12px',
        }}>
          {order.items?.map((item, i) => (
            <div key={i} style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: 'var(--text-secondary)',
              padding: '3px 0',
              borderBottom: i < order.items.length - 1
                ? '1px solid var(--border)' : 'none',
            }}>
              <span>{item.name} × {item.quantity} {item.unit}</span>
              <span style={{ color: 'var(--text-primary)' }}>
                {formatCurrency(item.subtotal)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
        {order.status === 'received' && (
          <button
            onClick={() => handleStatusUpdate('packing')}
            disabled={loading}
            style={{
              flex: 1, padding: '8px',
              background: 'var(--blue-light)',
              border: '1px solid rgba(59,130,246,0.3)',
              color: 'var(--blue)',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            📦 Start Packing
          </button>
        )}
        {order.status === 'packing' && (
          <button
            onClick={() => handleStatusUpdate('ready')}
            disabled={loading}
            style={{
              flex: 1, padding: '8px',
              background: 'var(--accent-light)',
              border: '1px solid rgba(108,99,255,0.3)',
              color: 'var(--accent)',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            ✅ Mark Ready
          </button>
        )}
        {order.status === 'ready' && (
          <button
            onClick={() => handleStatusUpdate('collected')}
            disabled={loading}
            style={{
              flex: 1, padding: '8px',
              background: 'var(--green-light)',
              border: '1px solid rgba(34,197,94,0.3)',
              color: 'var(--green)',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            🎉 Collected
          </button>
        )}
      </div>
    </div>
  );
}