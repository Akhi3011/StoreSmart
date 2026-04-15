import React, { useState, useEffect } from 'react';
import { getAllOrders, getAllCustomers } from '../api';
import { StatusBadge, CategoryBadge } from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, customersRes] = await Promise.all([
          getAllOrders(),
          getAllCustomers(),
        ]);
        setOrders(ordersRes.data);
        const map = {};
        customersRes.data.forEach((c) => { map[c.id] = c; });
        setCustomers(map);
      } catch {
        toast.error('Failed to load history');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = orders.filter((o) => {
    const customer = customers[o.customer_id];
    const matchSearch = !search ||
      customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
      String(o.id).includes(search);
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalRevenue = filtered
    .filter((o) => o.status === 'collected')
    .reduce((sum, o) => sum + o.total, 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '32px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{
          fontSize: '22px', fontWeight: '700',
          color: 'var(--text-primary)', marginBottom: '4px',
        }}>
          Order History
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          {filtered.length} orders · Revenue: {formatCurrency(totalRevenue)}
        </p>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', gap: '12px',
        marginBottom: '20px', flexWrap: 'wrap',
      }}>
        <input
          type="text"
          placeholder="Search customer or order ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            padding: '10px 16px',
            fontSize: '13px',
            width: '260px',
            outline: 'none',
          }}
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            padding: '10px 16px',
            fontSize: '13px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="all">All Status</option>
          <option value="received">Received</option>
          <option value="packing">Packing</option>
          <option value="ready">Ready</option>
          <option value="collected">Collected</option>
        </select>
      </div>

      {/* Orders list */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        overflow: 'hidden',
      }}>
        {filtered.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px',
            color: 'var(--text-muted)', fontSize: '14px',
          }}>
            No orders found
          </div>
        ) : (
          filtered.map((order, i) => {
            const customer = customers[order.customer_id];
            const isExpanded = expandedId === order.id;
            return (
              <div key={order.id} style={{
                borderBottom: i < filtered.length - 1
                  ? '1px solid var(--border)' : 'none',
              }}>
                {/* Order row */}
                <div
                  onClick={() =>
                    setExpandedId(isExpanded ? null : order.id)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      '60px 1fr 120px 100px 100px 80px',
                    padding: '14px 20px',
                    alignItems: 'center',
                    gap: '12px',
                    cursor: 'pointer',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={(e) =>
                    e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={(e) =>
                    e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{
                    fontSize: '13px', fontWeight: '600',
                    color: 'var(--accent)',
                  }}>
                    #{order.id}
                  </span>
                  <div>
                    <div style={{
                      fontSize: '14px', fontWeight: '500',
                      color: 'var(--text-primary)',
                    }}>
                      {customer?.name || 'Unknown'}
                    </div>
                    <div style={{
                      fontSize: '11px', color: 'var(--text-muted)',
                      marginTop: '2px',
                    }}>
                      {formatDate(order.created_at)}
                    </div>
                  </div>
                  <CategoryBadge
                    category={customer?.category || 'retail'} />
                  <StatusBadge status={order.status} />
                  <span style={{
                    fontSize: '14px', fontWeight: '700',
                    color: 'var(--text-primary)',
                  }}>
                    {formatCurrency(order.total)}
                  </span>
                  <span style={{
                    fontSize: '11px', color: 'var(--text-muted)',
                    textAlign: 'right',
                  }}>
                    {order.source === 'whatsapp' ? '📱' : '🏪'}
                    {' '}{isExpanded ? '▲' : '▼'}
                  </span>
                </div>

                {/* Expanded items */}
                {isExpanded && (
                  <div style={{
                    padding: '0 20px 16px',
                    background: 'var(--bg-secondary)',
                  }}>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns:
                        '1fr 80px 80px 80px 80px',
                      padding: '8px 12px',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      gap: '12px',
                    }}>
                      <span>Item</span>
                      <span>Qty</span>
                      <span>Unit</span>
                      <span>Rate</span>
                      <span>Subtotal</span>
                    </div>
                    {order.items?.map((item, j) => (
                      <div key={j} style={{
                        display: 'grid',
                        gridTemplateColumns:
                          '1fr 80px 80px 80px 80px',
                        padding: '6px 12px',
                        fontSize: '13px',
                        color: 'var(--text-secondary)',
                        borderTop: '1px solid var(--border)',
                        gap: '12px',
                      }}>
                        <span style={{
                          textTransform: 'capitalize',
                          color: 'var(--text-primary)',
                        }}>
                          {item.name}
                        </span>
                        <span>{item.quantity}</span>
                        <span>{item.unit}</span>
                        <span>₹{item.rate}</span>
                        <span style={{ color: 'var(--accent)' }}>
                          ₹{item.subtotal}
                        </span>
                      </div>
                    ))}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      padding: '10px 12px 0',
                      borderTop: '1px solid var(--border)',
                      marginTop: '4px',
                      fontSize: '14px',
                      fontWeight: '700',
                      color: 'var(--text-primary)',
                    }}>
                      Total: {formatCurrency(order.total)}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}