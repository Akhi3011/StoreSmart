import React, { useState, useEffect } from 'react';
import { getDailySummary, getDailyRevenue, getTopItems } from '../api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '20px 24px',
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{
        fontSize: '12px', color: 'var(--text-muted)',
        textTransform: 'uppercase', letterSpacing: '0.5px',
        fontWeight: '600', marginBottom: '8px',
      }}>
        {label}
      </div>
      <div style={{
        fontSize: '28px', fontWeight: '700', color,
        marginBottom: '4px',
      }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {sub}
        </div>
      )}
    </div>
  );
}

export default function DailySummary() {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, r, t] = await Promise.all([
          getDailySummary(),
          getDailyRevenue(),
          getTopItems(),
        ]);
        setSummary(s.data);
        setRevenue(r.data);
        setTopItems(t.data);
      } catch {
        toast.error('Failed to load summary');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '32px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{
          fontSize: '22px', fontWeight: '700',
          color: 'var(--text-primary)', marginBottom: '4px',
        }}>
          Daily Summary
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'long', year: 'numeric',
            month: 'long', day: 'numeric',
          })}
        </p>
      </div>

      {/* Stat cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '32px',
      }}>
        <StatCard
          label="Today's Orders"
          value={summary?.today_orders || 0}
          sub="Orders received today"
          color="var(--accent)"
        />
        <StatCard
          label="Today's Revenue"
          value={formatCurrency(summary?.today_revenue || 0)}
          sub="From collected orders"
          color="var(--green)"
        />
        <StatCard
          label="Pending Orders"
          value={summary?.pending_orders || 0}
          sub="Not yet collected"
          color="var(--amber)"
        />
        <StatCard
          label="Total Orders"
          value={summary?.total_orders || 0}
          sub="All time"
          color="var(--blue)"
        />
      </div>

      {/* Revenue chart */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '24px',
      }}>
        <div style={{
          fontSize: '15px', fontWeight: '600',
          color: 'var(--text-primary)', marginBottom: '20px',
        }}>
          Revenue — Last 7 Days
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={revenue}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₹${v}`}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                fontSize: '13px',
              }}
              formatter={(value) => [formatCurrency(value), 'Revenue']}
            />
            <Bar
              dataKey="revenue"
              fill="var(--accent)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top items + Orders chart side by side */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
      }}>
        {/* Top items */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '24px',
        }}>
          <div style={{
            fontSize: '15px', fontWeight: '600',
            color: 'var(--text-primary)', marginBottom: '16px',
          }}>
            Top Items Sold
          </div>
          {topItems.length === 0 ? (
            <p style={{
              color: 'var(--text-muted)', fontSize: '13px',
            }}>
              No data yet
            </p>
          ) : (
            topItems.map((item, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderBottom: i < topItems.length - 1
                  ? '1px solid var(--border)' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '24px', height: '24px',
                    borderRadius: '50%',
                    background: 'var(--accent-light)',
                    color: 'var(--accent)',
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px', fontWeight: '700',
                  }}>
                    {i + 1}
                  </div>
                  <span style={{
                    fontSize: '14px',
                    color: 'var(--text-primary)',
                  }}>
                    {item.name}
                  </span>
                </div>
                <span style={{
                  fontSize: '13px', color: 'var(--text-muted)',
                }}>
                  {item.quantity} units
                </span>
              </div>
            ))
          )}
        </div>

        {/* Orders per day chart */}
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
            Orders — Last 7 Days
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={revenue}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                }}
                formatter={(value) => [value, 'Orders']}
              />
              <Bar
                dataKey="orders"
                fill="var(--green)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}