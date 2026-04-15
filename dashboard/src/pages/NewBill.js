import React, { useState, useRef } from 'react';
import {
  getAllCustomers,
  getCustomerByPhone,
  createCustomer,
  scanTextBill,
  scanImageBill,
  generateFinalBill,
} from '../api';
import { CategoryBadge } from '../components/StatusBadge';
import { formatCurrency } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['retail', 'semiwholesale', 'wholesale'];

export default function NewBill() {
  const [step, setStep] = useState('customer');
  const [phone, setPhone] = useState('');
  const [customer, setCustomer] = useState(null);
  const [newCustomer, setNewCustomer] = useState({
    name: '', phone: '', address: '', category: 'retail',
  });
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [billItems, setBillItems] = useState([]);
  const [orderText, setOrderText] = useState('');
  const [scanning, setScanning] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [finalBill, setFinalBill] = useState(null);
  const fileInputRef = useRef();
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const searchCustomer = async () => {
    if (!phone) { toast.error('Enter phone number'); return; }
    try {
      const res = await getCustomerByPhone(phone);
      setCustomer(res.data);
      setIsNewCustomer(false);
      setStep('items');
      toast.success(`Found: ${res.data.name}`);
    } catch {
      setNewCustomer({ ...newCustomer, phone });
      setIsNewCustomer(true);
    }
  };

  const registerNewCustomer = async () => {
    if (!newCustomer.name || !newCustomer.phone) {
      toast.error('Name and phone are required');
      return;
    }
    try {
      const res = await createCustomer(newCustomer);
      setCustomer(res.data);
      setIsNewCustomer(false);
      setStep('items');
      toast.success('Customer registered!');
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Registration failed');
    }
  };

  const scanText = async () => {
    if (!orderText.trim()) {
      toast.error('Enter order text first');
      return;
    }
    setScanning(true);
    try {
      const res = await scanTextBill({
        customer_id: customer.id,
        order_text: orderText,
      });
      setBillItems(res.data.bill.items);
      toast.success('Order parsed successfully');
    } catch {
      toast.error('Could not parse order');
    } finally {
      setScanning(false);
    }
  };

  const scanImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScanning(true);
    try {
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(file);
      });
      const res = await scanImageBill({
        customer_id: customer.id,
        image_base64: base64,
      });
      setBillItems(res.data.bill.items);
      toast.success('Image scanned successfully');
    } catch {
      toast.error('Could not read image');
    } finally {
      setScanning(false);
    }
  };

  const updateItem = (index, field, value) => {
    const updated = [...billItems];
    updated[index][field] = value;
    if (field === 'quantity' || field === 'rate') {
      updated[index].subtotal =
        parseFloat(updated[index].quantity || 0) *
        parseInt(updated[index].rate || 0);
    }
    setBillItems(updated);
  };

  const removeItem = (index) => {
    setBillItems(billItems.filter((_, i) => i !== index));
  };

  const addManualItem = () => {
    setBillItems([
      ...billItems,
      { name: '', quantity: 1, unit: 'kg', rate: 0, subtotal: 0 },
    ]);
  };

  const total = billItems.reduce((sum, item) => sum + (item.subtotal || 0), 0);

  const handleGenerateBill = async () => {
    if (billItems.length === 0) {
      toast.error('Add at least one item');
      return;
    }
    setGenerating(true);
    try {
      const res = await generateFinalBill({
        customer_id: customer.id,
        items: billItems,
      });
      setFinalBill(res.data);
      setStep('bill');
      toast.success('Bill generated!');
    } catch {
      toast.error('Failed to generate bill');
    } finally {
      setGenerating(false);
    }
  };

  const resetAll = () => {
    setStep('customer');
    setPhone('');
    setCustomer(null);
    setIsNewCustomer(false);
    setBillItems([]);
    setOrderText('');
    setFinalBill(null);
  };

  const inputStyle = {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    padding: '10px 14px',
    fontSize: '13px',
    outline: 'none',
    width: '100%',
  };

  return (
    <div style={{ padding: '32px', maxWidth: '900px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{
          fontSize: '22px', fontWeight: '700',
          color: 'var(--text-primary)', marginBottom: '4px',
        }}>
          New Bill
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Walk-in customer billing
        </p>
      </div>

      {/* Steps indicator */}
      <div style={{
        display: 'flex', gap: '0',
        marginBottom: '32px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        overflow: 'hidden',
      }}>
        {[
          { key: 'customer', label: '1. Customer' },
          { key: 'items', label: '2. Items' },
          { key: 'bill', label: '3. Bill' },
        ].map(({ key, label }) => (
          <div key={key} style={{
            flex: 1, padding: '12px',
            textAlign: 'center',
            fontSize: '13px', fontWeight: '500',
            background: step === key
              ? 'var(--accent-light)' : 'transparent',
            color: step === key
              ? 'var(--accent)' : 'var(--text-muted)',
            borderRight: key !== 'bill'
              ? '1px solid var(--border)' : 'none',
          }}>
            {label}
          </div>
        ))}
      </div>

      {/* ── STEP 1: CUSTOMER ── */}
      {step === 'customer' && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '24px',
        }}>
          <div style={{
            fontSize: '15px', fontWeight: '600',
            color: 'var(--text-primary)', marginBottom: '20px',
          }}>
            Search Customer
          </div>

          {!isNewCustomer ? (
            <div style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                placeholder="Enter customer phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchCustomer()}
                style={{ ...inputStyle, flex: 1 }}
              />
              <button
                onClick={searchCustomer}
                style={{
                  background: 'var(--accent)', border: 'none',
                  color: '#fff', padding: '10px 24px',
                  borderRadius: '8px', fontSize: '13px',
                  fontWeight: '600', cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Search
              </button>
            </div>
          ) : (
            <div>
              <div style={{
                background: 'var(--amber-light)',
                border: '1px solid rgba(245,158,11,0.3)',
                borderRadius: '8px',
                padding: '12px 16px',
                fontSize: '13px',
                color: 'var(--amber)',
                marginBottom: '20px',
              }}>
                New customer — please fill in their details
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '16px',
              }}>
                {[
                  { key: 'name', label: 'Full Name', placeholder: 'Customer name' },
                  { key: 'phone', label: 'Phone', placeholder: 'Phone number' },
                  { key: 'address', label: 'Address', placeholder: 'Area / address' },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label style={{
                      fontSize: '11px', color: 'var(--text-muted)',
                      display: 'block', marginBottom: '6px',
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                    }}>
                      {label}
                    </label>
                    <input
                      value={newCustomer[key]}
                      onChange={(e) =>
                        setNewCustomer({ ...newCustomer, [key]: e.target.value })}
                      placeholder={placeholder}
                      style={inputStyle}
                    />
                  </div>
                ))}
                {isOwner && (
                  <div>
                    <label style={{
                      fontSize: '11px', color: 'var(--text-muted)',
                      display: 'block', marginBottom: '6px',
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                    }}>
                      Category
                    </label>
                    <select
                      value={newCustomer.category}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          category: e.target.value,
                        })}
                      style={inputStyle}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={registerNewCustomer}
                  style={{
                    background: 'var(--accent)', border: 'none',
                    color: '#fff', padding: '10px 24px',
                    borderRadius: '8px', fontSize: '13px',
                    fontWeight: '600', cursor: 'pointer',
                  }}
                >
                  Register & Continue
                </button>
                <button
                  onClick={() => setIsNewCustomer(false)}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    color: 'var(--text-secondary)',
                    padding: '10px 20px',
                    borderRadius: '8px', fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Back
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── STEP 2: ITEMS ── */}
      {step === 'items' && customer && (
        <div>
          {/* Customer info bar */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <div style={{
                fontSize: '15px', fontWeight: '600',
                color: 'var(--text-primary)',
              }}>
                {customer.name}
              </div>
              <div style={{
                fontSize: '12px', color: 'var(--text-muted)',
                marginTop: '2px',
              }}>
                {customer.phone}
              </div>
            </div>
            <CategoryBadge category={customer.category} />
          </div>

          {/* Scan options */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px',
          }}>
            <div style={{
              fontSize: '14px', fontWeight: '600',
              color: 'var(--text-primary)', marginBottom: '16px',
            }}>
              Enter Order
            </div>

            {/* Text input */}
            <div style={{ marginBottom: '12px' }}>
              <textarea
                placeholder="Type order here: 2kg rice, 1L oil, 3 soap..."
                value={orderText}
                onChange={(e) => setOrderText(e.target.value)}
                rows={3}
                style={{
                  ...inputStyle,
                  resize: 'vertical',
                  lineHeight: '1.5',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={scanText}
                disabled={scanning}
                style={{
                  background: 'var(--accent-light)',
                  border: '1px solid rgba(108,99,255,0.3)',
                  color: 'var(--accent)',
                  padding: '9px 18px', borderRadius: '8px',
                  fontSize: '13px', fontWeight: '600',
                  cursor: scanning ? 'not-allowed' : 'pointer',
                }}
              >
                {scanning ? '⏳ Reading...' : '✨ Parse with AI'}
              </button>

              <button
                onClick={() => fileInputRef.current.click()}
                disabled={scanning}
                style={{
                  background: 'var(--blue-light)',
                  border: '1px solid rgba(59,130,246,0.3)',
                  color: 'var(--blue)',
                  padding: '9px 18px', borderRadius: '8px',
                  fontSize: '13px', fontWeight: '600',
                  cursor: scanning ? 'not-allowed' : 'pointer',
                }}
              >
                {scanning ? '⏳ Scanning...' : '📷 Scan Photo'}
              </button>

              <button
                onClick={addManualItem}
                style={{
                  background: 'var(--green-light)',
                  border: '1px solid rgba(34,197,94,0.3)',
                  color: 'var(--green)',
                  padding: '9px 18px', borderRadius: '8px',
                  fontSize: '13px', fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                + Add Item Manually
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={scanImage}
              style={{ display: 'none' }}
            />
          </div>

          {/* Bill items table */}
          {billItems.length > 0 && (
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              overflow: 'hidden',
              marginBottom: '20px',
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 80px 70px 80px 90px 36px',
                padding: '10px 16px',
                background: 'var(--bg-secondary)',
                borderBottom: '1px solid var(--border)',
                fontSize: '11px', fontWeight: '600',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px', gap: '8px',
              }}>
                <span>Item</span>
                <span>Qty</span>
                <span>Unit</span>
                <span>Rate ₹</span>
                <span>Subtotal</span>
                <span></span>
              </div>

              {billItems.map((item, i) => (
                <div key={i} style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 80px 70px 80px 90px 36px',
                  padding: '10px 16px',
                  borderBottom: i < billItems.length - 1
                    ? '1px solid var(--border)' : 'none',
                  alignItems: 'center', gap: '8px',
                }}>
                  <input
                    value={item.name}
                    onChange={(e) => updateItem(i, 'name', e.target.value)}
                    style={{
                      ...inputStyle,
                      padding: '6px 10px',
                      textTransform: 'capitalize',
                    }}
                  />
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(i, 'quantity', parseFloat(e.target.value))}
                    style={{ ...inputStyle, padding: '6px 10px' }}
                  />
                  <select
                    value={item.unit}
                    onChange={(e) => updateItem(i, 'unit', e.target.value)}
                    style={{ ...inputStyle, padding: '6px 8px' }}
                  >
                    {['kg', 'g', 'L', 'ml', 'pcs', 'packet', 'dozen'].map(
                      (u) => <option key={u} value={u}>{u}</option>
                    )}
                  </select>
                  <input
                    type="number"
                    value={item.rate}
                    onChange={(e) =>
                      updateItem(i, 'rate', parseInt(e.target.value))}
                    style={{ ...inputStyle, padding: '6px 10px' }}
                  />
                  <span style={{
                    fontSize: '14px', fontWeight: '600',
                    color: 'var(--accent)',
                  }}>
                    {formatCurrency(item.subtotal || 0)}
                  </span>
                  <button
                    onClick={() => removeItem(i)}
                    style={{
                      background: 'var(--red-light)',
                      border: '1px solid rgba(239,68,68,0.3)',
                      color: 'var(--red)',
                      width: '28px', height: '28px',
                      borderRadius: '6px', fontSize: '14px',
                      cursor: 'pointer', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}

              {/* Total row */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                padding: '14px 16px',
                borderTop: '2px solid var(--border)',
                background: 'var(--bg-secondary)',
              }}>
                <div style={{
                  fontSize: '18px', fontWeight: '700',
                  color: 'var(--text-primary)',
                }}>
                  Total: <span style={{ color: 'var(--accent)' }}>
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {billItems.length > 0 && (
            <button
              onClick={handleGenerateBill}
              disabled={generating}
              style={{
                background: 'var(--accent)', border: 'none',
                color: '#fff', padding: '13px 32px',
                borderRadius: '10px', fontSize: '15px',
                fontWeight: '700', cursor: generating
                  ? 'not-allowed' : 'pointer',
                width: '100%',
              }}
            >
              {generating
                ? '⏳ Generating...'
                : `Generate Bill — ${formatCurrency(total)}`}
            </button>
          )}
        </div>
      )}

      {/* ── STEP 3: FINAL BILL ── */}
      {step === 'bill' && finalBill && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--green)',
          borderRadius: '12px',
          padding: '28px',
        }}>
          {/* Bill header */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              fontSize: '20px', fontWeight: '800',
              color: 'var(--accent)', marginBottom: '4px',
            }}>
              KiranaFlow
            </div>
            <div style={{
              fontSize: '14px', color: 'var(--text-secondary)',
            }}>
              Rajesh Kirana Stores
            </div>
            <div style={{
              fontSize: '12px', color: 'var(--text-muted)',
              marginTop: '4px',
            }}>
              Order #{finalBill.order_id} ·{' '}
              {new Date().toLocaleString('en-IN')}
            </div>
          </div>

          <div style={{
            borderTop: '1px dashed var(--border)',
            borderBottom: '1px dashed var(--border)',
            padding: '16px 0', marginBottom: '20px',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: '13px', color: 'var(--text-muted)',
              marginBottom: '10px',
            }}>
              <span>Customer: {finalBill.customer}</span>
              <CategoryBadge category={finalBill.bill?.category} />
            </div>

            {finalBill.bill?.items?.map((item, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                padding: '5px 0',
                borderBottom: '1px solid var(--border)',
              }}>
                <span style={{ textTransform: 'capitalize' }}>
                  {item.name} × {item.quantity} {item.unit}
                  <span style={{
                    color: 'var(--text-muted)',
                    fontSize: '11px',
                    marginLeft: '6px',
                  }}>
                    @ ₹{item.rate}
                  </span>
                </span>
                <span style={{
                  fontWeight: '600',
                  color: 'var(--text-primary)',
                }}>
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '20px', fontWeight: '800',
            color: 'var(--text-primary)',
            marginBottom: '24px',
          }}>
            <span>Total</span>
            <span style={{ color: 'var(--green)' }}>
              {formatCurrency(finalBill.bill?.total)}
            </span>
          </div>

          <div style={{
            background: 'var(--green-light)',
            border: '1px solid rgba(34,197,94,0.3)',
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '13px',
            color: 'var(--green)',
            marginBottom: '20px',
            textAlign: 'center',
          }}>
            ✅ Bill sent to customer WhatsApp automatically
          </div>

          <button
            onClick={resetAll}
            style={{
              background: 'var(--accent)', border: 'none',
              color: '#fff', padding: '12px',
              borderRadius: '10px', fontSize: '14px',
              fontWeight: '600', cursor: 'pointer',
              width: '100%',
            }}
          >
            New Bill
          </button>
        </div>
      )}
    </div>
  );
}