import React, { useState, useEffect } from 'react';
import { getAllOrders, getAllCustomers } from '../api';
import OrderCard from '../components/OrderCard';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const STATUS_TABS = ['received', 'packing', 'ready', 'collected'];

export default function LiveOrders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState({});
  const [activeTab, setActiveTab] = useState('received');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [ordersRes, customersRes] = await Promise.all([
        getAllOrders(),
        getAllCustomers(),
      ]);
      setOrders(ordersRes.data);
      const customerMap = {};
      customersRes.data.forEach((c) => {
        customerMap[c.id] = c;
      });
      setCustomers(customerMap);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredOrders = orders.filter((o) => o.status === activeTab);

  const countByStatus = (status) =>
    orders.filter((o) => o.status === status).length;

  const tabColors = {
    received: 'var(--amber)',
    packing: 'var(--blue)',
    ready: 'var(--accent)',
    collected: 'var(--green)',
  };

  return (
    <div style={{ padding: '32px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '28px',
      }}>
        <div>
          <h1 style={{
            fontSize: '22px',
            fontWeight: '700',
            color: 'var(--text-primary)',
            marginBottom: '4px',
          }}>
            Live Orders
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Auto-refreshes every 5 seconds
          </p>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'var(--green-light)',
          border: '1px solid rgba(34,197,94,0.3)',
          padding: '6px 14px',
          borderRadius: '20px',
        }}>
          <div style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            background: 'var(--green)',
            animation: 'pulse 2s infinite',
          }} />
          <span style={{
            fontSize: '12px',
            color: 'var(--green)',
            fontWeight: '500',
          }}>
            Live
          </span>
        </div>
      </div>

      {/* Status tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '24px',
        flexWrap: 'wrap',
      }}>
        {STATUS_TABS.map((tab) => {
          const isActive = activeTab === tab;
          const color = tabColors[tab];
          const count = countByStatus(tab);
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 18px',
                borderRadius: '8px',
                border: `1px solid ${isActive ? color : 'var(--border)'}`,
                background: isActive
                  ? `${color}22` : 'var(--bg-card)',
                color: isActive ? color : 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: isActive ? '600' : '400',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.15s',
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              <span style={{
                background: isActive ? color : 'var(--border)',
                color: isActive ? '#fff' : 'var(--text-muted)',
                borderRadius: '10px',
                padding: '1px 7px',
                fontSize: '11px',
                fontWeight: '600',
              }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders grid */}
      {loading ? (
        <LoadingSpinner />
      ) : filteredOrders.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: 'var(--text-muted)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
          <div style={{ fontSize: '14px' }}>
            No {activeTab} orders right now
          </div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '16px',
        }}>
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              customer={customers[order.customer_id]}
              onRefresh={fetchData}
            />
          ))}
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}