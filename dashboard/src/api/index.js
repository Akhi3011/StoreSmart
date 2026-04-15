import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
});

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kf_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If token expires redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// ── AUTH ──
export const loginAPI = (data) =>
  api.post('/auth/login', data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

// ── ORDERS ──
export const getAllOrders = () => api.get('/orders/');
export const getOrdersByStatus = (status) =>
  api.get(`/orders/status/${status}`);
export const updateOrderStatus = (id, status) =>
  api.put(`/orders/${id}/status`, { status });

// ── CUSTOMERS ──
export const getAllCustomers = () => api.get('/customers/');
export const getCustomerByPhone = (phone) =>
  api.get(`/customers/phone/${phone}`);
export const createCustomer = (data) => api.post('/customers/', data);
export const updateCustomer = (id, data) =>
  api.put(`/customers/${id}`, data);

// ── PRICES ──
export const getAllPrices = () => api.get('/prices/');
export const addPrice = (data) => api.post('/prices/', data);
export const updatePrice = (id, data) => api.put(`/prices/${id}`, data);
export const deletePrice = (id) => api.delete(`/prices/${id}`);

// ── BILLING ──
export const scanTextBill = (data) =>
  api.post('/billing/scan-text', data);
export const scanImageBill = (data) =>
  api.post('/billing/scan-image', data);
export const generateFinalBill = (data) =>
  api.post('/billing/generate', data);

// ── ANALYTICS ──
export const getDailySummary = () => api.get('/analytics/summary');
export const getDailyRevenue = () => api.get('/analytics/revenue');
export const getTopItems = () => api.get('/analytics/top-items');

export default api;