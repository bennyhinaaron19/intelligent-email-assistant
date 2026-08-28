import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('assistant_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling 401 unauthenticated
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isAuthPath = window.location.pathname.includes('/login');
      if (!isAuthPath) {
        localStorage.removeItem('assistant_token');
        localStorage.removeItem('assistant_user');
        window.location.href = '/login?session=expired';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  getGoogleAuthUrl: () => api.get('/auth/google'),
  demoLogin: () => api.post('/auth/demo-login'),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  disconnectGmail: () => api.post('/auth/disconnect-gmail')
};

export const emailApi = {
  getEmails: (params) => api.get('/emails', { params }),
  searchEmails: (q) => api.get('/emails/search', { params: { q } }),
  getEmailById: (id) => api.get(`/emails/${id}`),
  markRead: (id) => api.post(`/emails/${id}/read`),
  markUnread: (id) => api.post(`/emails/${id}/unread`),
  starEmail: (id, isStarred) => api.post(`/emails/${id}/star`, { isStarred }),
  archiveEmail: (id) => api.post(`/emails/${id}/archive`),
  deleteEmail: (id) => api.delete(`/emails/${id}`),
  sendEmail: (payload) => api.post('/emails/send', payload),
  replyToEmail: (id, payload) => api.post(`/emails/${id}/reply`, payload)
};

export const aiApi = {
  summarize: (payload) => api.post('/ai/summarize', payload),
  generateReply: (payload) => api.post('/ai/generate-reply', payload)
};

export const activityApi = {
  getActivity: (params) => api.get('/activity', { params })
};

export default api;
