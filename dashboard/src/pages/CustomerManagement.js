import React, { useState, useEffect } from 'react';
import { getAllCustomers, updateCustomer } from '../api';
import { CategoryBadge } from '../components/StatusBadge';
import { formatDateOnly } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = ['retail', 'semiwholesale', 'wholesale'];

export default function CustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editCategory, setEditCategory] = useState('');
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const fetchCustomers = async () => {
    try {
      const res = await getAllCustomers();
      setCustomers(res.data);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleCategoryUpdate = async (id) => {
    try {
      await updateCustomer(id, { category: editCategory });
      toast.success('Category updated');
      setEditingId(null);
      fetchCustomers();
    } catch {
      toast.error('Failed to update category');
    }
  };

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  if (loading) return <LoadingSpinner />;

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
            fontSize: '22px', fontWeight: '700',
            color: 'var(--text-primary)', marginBottom: '4px',
          }}>
            Customers
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            {customers.length} registered customers
          </p>
        </div>
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            padding: '10px 16px',
            fontSize: '13px',
            width: '250px',
            outline: 'none',
          }}
        />
      </div>

      {/* Customer list */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        overflow: 'hidden',
      }}>
        {/* Header row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 140px 130px 120px 100px',
          padding: '12px 20px',
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border)',
          fontSize: '11px',
          fontWeight: '600',
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          gap: '12px',
        }}>
          <span>Customer</span>
          <span>Phone</span>
          <span>Address</span>
          <span>Category</span>
          <span>Joined</span>
        </div>

        {filtered.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px',
            color: 'var(--text-muted)', fontSize: '14px',
          }}>
            No customers found
          </div>
        ) : (
          filtered.map((customer, i) => (
            <div
              key={customer.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 140px 130px 120px 100px',
                padding: '14px 20px',
                borderBottom: i < filtered.length - 1
                  ? '1px solid var(--border)' : 'none',
                alignItems: 'center',
                gap: '12px',
                transition: 'background 0.1s',
              }}
              onMouseEnter={(e) =>
                e.currentTarget.style.background = 'var(--bg-hover)'}
              onMouseLeave={(e) =>
                e.currentTarget.style.background = 'transparent'}
            >
              <div>
                <div style={{
                  fontSize: '14px', fontWeight: '500',
                  color: 'var(--text-primary)',
                }}>
                  {customer.name}
                </div>
                <div style={{
                  fontSize: '11px', color: 'var(--text-muted)',
                  marginTop: '2px',
                }}>
                  #{customer.id}
                </div>
              </div>

              <span style={{
                fontSize: '13px', color: 'var(--text-secondary)',
                fontFamily: 'monospace',
              }}>
                {customer.phone}
              </span>

              <span style={{
                fontSize: '12px', color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {customer.address || '—'}
              </span>

              <div>
                {editingId === customer.id ? (
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        borderRadius: '6px',
                        color: 'var(--text-primary)',
                        padding: '4px 8px',
                        fontSize: '12px',
                        outline: 'none',
                      }}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleCategoryUpdate(customer.id)}
                      style={{
                        background: 'var(--green-light)',
                        border: '1px solid rgba(34,197,94,0.3)',
                        color: 'var(--green)',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      ✓
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--border)',
                        color: 'var(--text-muted)',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => {
                      if (!isOwner) return;
                      setEditingId(customer.id);
                      setEditCategory(customer.category);
                    }}
                    style={{ cursor: isOwner ? 'pointer' : 'default' }}
                    title={isOwner ? 'Click to change category' : ''}
                  >
                    <CategoryBadge category={customer.category} />
                  </div>
                )}
              </div>

              <span style={{
                fontSize: '11px', color: 'var(--text-muted)',
              }}>
                {formatDateOnly(customer.created_at)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}