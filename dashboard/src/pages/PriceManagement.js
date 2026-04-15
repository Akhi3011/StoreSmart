import React, { useState, useEffect } from 'react';
import { getAllPrices, addPrice, updatePrice, deletePrice } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PriceManagement() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({
    item_name: '', retail_rate: '',
    semiwholesale_rate: '', wholesale_rate: '', unit: 'kg',
  });
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const fetchPrices = async () => {
    try {
      const res = await getAllPrices();
      setPrices(res.data);
    } catch {
      toast.error('Failed to load prices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPrices(); }, []);

  const handleEdit = (price) => {
    setEditingId(price.id);
    setEditValues({
      retail_rate: price.retail_rate,
      semiwholesale_rate: price.semiwholesale_rate,
      wholesale_rate: price.wholesale_rate,
      unit: price.unit,
    });
  };

  const handleSave = async (id) => {
    try {
      await updatePrice(id, {
        retail_rate: parseInt(editValues.retail_rate),
        semiwholesale_rate: parseInt(editValues.semiwholesale_rate),
        wholesale_rate: parseInt(editValues.wholesale_rate),
        unit: editValues.unit,
      });
      toast.success('Price updated');
      setEditingId(null);
      fetchPrices();
    } catch {
      toast.error('Failed to update price');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    try {
      await deletePrice(id);
      toast.success(`${name} deleted`);
      fetchPrices();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleAdd = async () => {
    if (!newItem.item_name || !newItem.retail_rate) {
      toast.error('Please fill item name and retail rate');
      return;
    }
    try {
      await addPrice({
        item_name: newItem.item_name.toLowerCase().trim(),
        retail_rate: parseInt(newItem.retail_rate),
        semiwholesale_rate: parseInt(newItem.semiwholesale_rate || newItem.retail_rate),
        wholesale_rate: parseInt(newItem.wholesale_rate || newItem.retail_rate),
        unit: newItem.unit,
      });
      toast.success(`${newItem.item_name} added`);
      setNewItem({
        item_name: '', retail_rate: '',
        semiwholesale_rate: '', wholesale_rate: '', unit: 'kg',
      });
      setShowAdd(false);
      fetchPrices();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to add item');
    }
  };

  const inputStyle = {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    color: 'var(--text-primary)',
    padding: '6px 10px',
    fontSize: '13px',
    width: '80px',
    outline: 'none',
  };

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
            Price Management
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Update rates every morning before opening
          </p>
        </div>
        {isOwner && (
          <button
            onClick={() => setShowAdd(!showAdd)}
            style={{
              background: 'var(--accent)',
              border: 'none',
              color: '#fff',
              padding: '10px 20px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            + Add Item
          </button>
        )}
      </div>

      {/* Add new item form */}
      {showAdd && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--accent)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '20px',
        }}>
          <div style={{
            fontSize: '14px', fontWeight: '600',
            color: 'var(--text-primary)', marginBottom: '16px',
          }}>
            Add New Item
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '12px',
            marginBottom: '16px',
          }}>
            {[
              { key: 'item_name', label: 'Item Name', wide: true },
              { key: 'retail_rate', label: 'Retail ₹' },
              { key: 'semiwholesale_rate', label: 'Semi-WS ₹' },
              { key: 'wholesale_rate', label: 'Wholesale ₹' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label style={{
                  fontSize: '11px', color: 'var(--text-muted)',
                  display: 'block', marginBottom: '4px',
                }}>
                  {label}
                </label>
                <input
                  value={newItem[key]}
                  onChange={(e) =>
                    setNewItem({ ...newItem, [key]: e.target.value })}
                  style={{
                    ...inputStyle,
                    width: '100%',
                  }}
                  placeholder={label}
                />
              </div>
            ))}
            <div>
              <label style={{
                fontSize: '11px', color: 'var(--text-muted)',
                display: 'block', marginBottom: '4px',
              }}>
                Unit
              </label>
              <select
                value={newItem.unit}
                onChange={(e) =>
                  setNewItem({ ...newItem, unit: e.target.value })}
                style={{ ...inputStyle, width: '100%' }}
              >
                {['kg', 'g', 'L', 'ml', 'pcs', 'packet', 'dozen'].map(
                  (u) => <option key={u} value={u}>{u}</option>
                )}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleAdd}
              style={{
                background: 'var(--accent)', border: 'none',
                color: '#fff', padding: '8px 20px',
                borderRadius: '8px', fontSize: '13px',
                fontWeight: '600', cursor: 'pointer',
              }}
            >
              Save Item
            </button>
            <button
              onClick={() => setShowAdd(false)}
              style={{
                background: 'transparent',
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)',
                padding: '8px 20px', borderRadius: '8px',
                fontSize: '13px', cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Price table */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        overflow: 'hidden',
      }}>
        {/* Table header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 80px 100px 100px 100px 80px',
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
          <span>Item</span>
          <span>Unit</span>
          <span>Retail ₹</span>
          <span>Semi-WS ₹</span>
          <span>Wholesale ₹</span>
          <span>Actions</span>
        </div>

        {/* Table rows */}
        {prices.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px',
            color: 'var(--text-muted)', fontSize: '14px',
          }}>
            No items yet. Click "Add Item" to get started.
          </div>
        ) : (
          prices.map((price, i) => (
            <div
              key={price.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 80px 100px 100px 100px 80px',
                padding: '14px 20px',
                borderBottom: i < prices.length - 1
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
              <span style={{
                fontSize: '14px', fontWeight: '500',
                color: 'var(--text-primary)',
                textTransform: 'capitalize',
              }}>
                {price.item_name}
              </span>

              {editingId === price.id ? (
                <>
                  <select
                    value={editValues.unit}
                    onChange={(e) =>
                      setEditValues({ ...editValues, unit: e.target.value })}
                    style={inputStyle}
                  >
                    {['kg', 'g', 'L', 'ml', 'pcs', 'packet', 'dozen'].map(
                      (u) => <option key={u} value={u}>{u}</option>
                    )}
                  </select>
                  {['retail_rate', 'semiwholesale_rate', 'wholesale_rate'].map(
                    (field) => (
                      <input
                        key={field}
                        type="number"
                        value={editValues[field]}
                        onChange={(e) =>
                          setEditValues({
                            ...editValues,
                            [field]: e.target.value,
                          })}
                        style={inputStyle}
                      />
                    )
                  )}
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      onClick={() => handleSave(price.id)}
                      style={{
                        background: 'var(--green-light)',
                        border: '1px solid rgba(34,197,94,0.3)',
                        color: 'var(--green)',
                        padding: '4px 8px', borderRadius: '6px',
                        fontSize: '11px', cursor: 'pointer',
                      }}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--border)',
                        color: 'var(--text-muted)',
                        padding: '4px 8px', borderRadius: '6px',
                        fontSize: '11px', cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span style={{
                    fontSize: '13px', color: 'var(--text-secondary)',
                  }}>
                    {price.unit}
                  </span>
                  <span style={{
                    fontSize: '14px', color: 'var(--green)',
                    fontWeight: '500',
                  }}>
                    ₹{price.retail_rate}
                  </span>
                  <span style={{
                    fontSize: '14px', color: 'var(--blue)',
                    fontWeight: '500',
                  }}>
                    ₹{price.semiwholesale_rate}
                  </span>
                  <span style={{
                    fontSize: '14px', color: 'var(--accent)',
                    fontWeight: '500',
                  }}>
                    ₹{price.wholesale_rate}
                  </span>
                  {isOwner && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => handleEdit(price)}
                        style={{
                          background: 'var(--accent-light)',
                          border: '1px solid rgba(108,99,255,0.3)',
                          color: 'var(--accent)',
                          padding: '4px 10px', borderRadius: '6px',
                          fontSize: '11px', cursor: 'pointer',
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          handleDelete(price.id, price.item_name)}
                        style={{
                          background: 'var(--red-light)',
                          border: '1px solid rgba(239,68,68,0.3)',
                          color: 'var(--red)',
                          padding: '4px 10px', borderRadius: '6px',
                          fontSize: '11px', cursor: 'pointer',
                        }}
                      >
                        Del
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}