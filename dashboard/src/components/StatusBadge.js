import React from 'react';
import { getStatusColor, getCategoryColor } from '../utils/helpers';

export function StatusBadge({ status }) {
  const { color, bg } = getStatusColor(status);
  return (
    <span style={{
      background: bg,
      color: color,
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      border: `1px solid ${color}33`,
    }}>
      {status}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const { color, bg } = getCategoryColor(category);
  const labels = {
    wholesale: 'Wholesale',
    semiwholesale: 'Semi-WS',
    retail: 'Retail',
  };
  return (
    <span style={{
      background: bg,
      color: color,
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '600',
      border: `1px solid ${color}33`,
    }}>
      {labels[category] || 'Retail'}
    </span>
  );
}