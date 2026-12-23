import axios, { AxiosError } from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export function imageUrl(path: string | null | undefined): string {
  if (!path) return '';
  // If already absolute, return as-is
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE_URL}${path}`;
}

export default api;

export const authAPI = {
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    student_id?: string;
    department?: string;
    course?: string;
    hostel_block?: string;
    phone?: string;
  }) => api.post('/api/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/login', data),

  getMe: () => api.get('/api/auth/me'),

  logout: () => api.post('/api/auth/logout'),
};

export const userAPI = {
  getProfile: () => api.get('/api/users/me'),
  updateProfile: (data: {
    full_name?: string;
    phone?: string;
    department?: string;
    course?: string;
    hostel_block?: string;
  }) => api.put('/api/users/me', data),
  listUsers: () => api.get('/api/users/'),
  getUser: (id: number) => api.get(`/api/users/${id}`),
  setRole: (id: number, role: string) =>
    api.put(`/api/users/${id}/role`, {}, { params: { role } }),
};

export const categoryAPI = {
  list: () => api.get('/api/categories/'),
  create: (data: {
    name: string;
    slug: string;
    description?: string;
    is_custom?: boolean;
    is_active?: boolean;
  }) => api.post('/api/categories/', data),
  update: (id: number, data: Partial<{
    name: string;
    slug: string;
    description?: string;
    is_custom?: boolean;
    is_active?: boolean;
  }>) => api.put(`/api/categories/${id}`, data),
  delete: (id: number) => api.delete(`/api/categories/${id}`),
};

export const listingAPI = {
  list: (params?: {
    skip?: number;
    limit?: number;
    category_id?: number;
    owner_id?: number;
    search?: string;
    min_price?: number;
    max_price?: number;
    is_available?: boolean;
    hostel_block?: string;
    free_only?: boolean;
  }) => api.get('/api/listings/', { params }),

  create: (data: FormData) => api.post('/api/listings/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),

  get: (id: number) => api.get(`/api/listings/${id}`),

  update: (id: number, data: {
    title?: string;
    description?: string;
    category_id?: number;
    price?: number;
    security_deposit?: number;
    condition?: string;
    hostel_block?: string;
    is_available?: boolean;
    is_active?: boolean;
  }) => api.put(`/api/listings/${id}`, data),

  delete: (id: number) => api.delete(`/api/listings/${id}`),
};

export const wantedRequestAPI = {
  list: (params?: { skip?: number; limit?: number; category_id?: number }) =>
    api.get('/api/wanted-requests/', { params }),

  create: (data: {
    title: string;
    description: string;
    category_id: number;
    max_budget?: number;
    required_duration?: string;
  }) => api.post('/api/wanted-requests/', data),

  get: (id: number) => api.get(`/api/wanted-requests/${id}`),

  update: (id: number, data: Partial<{
    title: string;
    description: string;
    category_id: number;
    max_budget?: number;
    required_duration?: string;
    is_active?: boolean;
  }>) => api.put(`/api/wanted-requests/${id}`, data),

  delete: (id: number) => api.delete(`/api/wanted-requests/${id}`),
};

export const transactionAPI = {
  list: () => api.get('/api/transactions/'),

  create: (data: {
    listing_id: number;
    agreed_price?: number;
    security_deposit?: number;
    start_date?: string;
    end_date?: string;
  }) => api.post('/api/transactions/', data),

  get: (id: number) => api.get(`/api/transactions/${id}`),

  update: (id: number, data: Partial<{
    status: string;
    agreed_price?: number;
    security_deposit?: number;
    start_date?: string;
    end_date?: string;
    handover_confirmed_at?: string;
    receipt_confirmed_at?: string;
    return_confirmed_at?: string;
    owner_return_confirmed_at?: string;
    is_overdue?: boolean;
  }>) => api.put(`/api/transactions/${id}`, data),

  listAll: () => api.get('/api/transactions/admin/all'),
};

export const messageAPI = {
  listConversations: () => api.get('/api/messages/conversations'),

  createConversation: (participant2_id: number, listing_id?: number, listing_title?: string) =>
    api.post('/api/messages/conversations', {}, {
      params: { participant2_id, listing_id, listing_title },
    }),

  getMessages: (conversation_id: number) =>
    api.get(`/api/messages/conversations/${conversation_id}/messages`),

  sendMessage: (conversation_id: number, data: {
    content: string;
    transaction_id?: number;
  }) => api.post(`/api/messages/conversations/${conversation_id}/messages`, data),

  uploadAttachment: (conversation_id: number, file: File, content = '') => {
    const fd = new FormData();
    fd.append('file', file);
    if (content) fd.append('content', content);
    return api.post(`/api/messages/conversations/${conversation_id}/upload`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  editMessage: (conversation_id: number, message_id: number, content: string) =>
    api.put(`/api/messages/conversations/${conversation_id}/messages/${message_id}`, { content }),

  deleteMessage: (conversation_id: number, message_id: number) =>
    api.delete(`/api/messages/conversations/${conversation_id}/messages/${message_id}`),
};

export const notificationAPI = {
  list: (params?: { skip?: number; limit?: number }) =>
    api.get('/api/notifications/', { params }),

  unreadCount: () => api.get('/api/notifications/unread-count'),

  markRead: (id: number) =>
    api.put(`/api/notifications/${id}/read`),

  create: (data: {
    user_id: number;
    title: string;
    content: string;
    type: string;
  }) => api.post('/api/notifications/', data),
};

export const reviewAPI = {
  create: (data: {
    transaction_id: number;
    reviewee_id: number;
    rating: number;
    comment?: string;
  }) => api.post('/api/reviews/', data),

  getForUser: (userId: number) => api.get(`/api/reviews/user/${userId}`),
};

export const reportAPI = {
  create: (data: {
    reported_user_id?: number;
    listing_id?: number;
    transaction_id?: number;
    reason: string;
    description?: string;
  }) => api.post('/api/reports/', data),

  list: () => api.get('/api/reports/'),

  update: (id: number, status: string) =>
    api.put(`/api/reports/${id}`, {}, { params: { status } }),
};

export const verificationAPI = {
  submit: (data: {
    student_id_document_url?: string;
  }) => api.post('/api/verification/', data),

  getMe: () => api.get('/api/verification/me'),

  list: (params?: { status?: string }) =>
    api.get('/api/verification/', { params }),

  review: (id: number, data: {
    status: string;
    admin_notes?: string;
  }) => api.put(`/api/verification/${id}`, data),
};

export const adminAPI = {
  dashboard: () => api.get('/api/admin/dashboard'),
};
