export function formatCurrency(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateOnly(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getCategoryColor(category) {
  switch (category) {
    case 'wholesale':
      return { color: '#6c63ff', bg: 'rgba(108,99,255,0.15)' };
    case 'semiwholesale':
      return { color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' };
    default:
      return { color: '#22c55e', bg: 'rgba(34,197,94,0.15)' };
  }
}

export function getStatusColor(status) {
  switch (status) {
    case 'received':
      return { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' };
    case 'packing':
      return { color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' };
    case 'ready':
      return { color: '#6c63ff', bg: 'rgba(108,99,255,0.15)' };
    case 'collected':
      return { color: '#22c55e', bg: 'rgba(34,197,94,0.15)' };
    default:
      return { color: '#8b8fa8', bg: 'rgba(139,143,168,0.15)' };
  }
}

export function getCategoryLabel(category) {
  switch (category) {
    case 'wholesale': return 'Wholesale';
    case 'semiwholesale': return 'Semi-Wholesale';
    default: return 'Retail';
  }
}