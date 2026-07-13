import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token to Authorization headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auto token clearing on 401 error
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: async (userData) => {
    const response = await api.post('/api/auth/signup', userData);
    return response.data;
  },
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  }
};

export const eventsAPI = {
  getAll: async () => {
    const response = await api.get('/api/events');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/api/events/${id}`);
    return response.data;
  },
  create: async (eventData) => {
    const response = await api.post('/api/events', eventData);
    return response.data;
  },
  book: async (id, bookingData) => {
    const response = await api.post(`/api/events/${id}/book`, bookingData);
    return response.data;
  },
  getMyBookings: async () => {
    const response = await api.get('/api/events/my-bookings');
    return response.data;
  },
  getVendorBookings: async () => {
    const response = await api.get('/api/events/bookings/vendor');
    return response.data;
  },
  getBookingById: async (bookingId) => {
    const response = await api.get(`/api/events/bookings/${bookingId}`);
    return response.data;
  },
  updateBookingStatus: async (bookingId, status) => {
    const response = await api.put(`/api/events/bookings/${bookingId}/status`, { status });
    return response.data;
  },
  getReviews: async (eventId) => {
    const response = await api.get(`/api/events/${eventId}/reviews`);
    return response.data;
  },
  addReview: async (eventId, reviewData) => {
    const response = await api.post(`/api/events/${eventId}/reviews`, reviewData);
    return response.data;
  }
};

export default api;
