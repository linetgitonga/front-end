import axios from 'axios';

const baseURL = 'http://localhost:3000/words/';
const authBaseURL = 'http://localhost:3000/auth/';
const ticketBaseURL = 'http://localhost:3000/tickets/';

export const commonDepartments = [
  'IT Support',
  'Human Resources',
  'Finance',
  'Operations',
  'Sales',
  'Marketing',
  'Customer Service',
  'Legal',
  'Procurement',
  'Administration'
];

const client = axios.create();

const getToken = () => localStorage.getItem('helpdesk_token') || '';

client.interceptors.request.use(config => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const normalizeEntry = entry => ({
  ...entry,
  key: entry.key || entry.german || '',
  response: entry.response || entry.english || '',
  department: entry.department || 'General',
  usageCount: typeof entry.usageCount === 'number' ? entry.usageCount : 0,
  lastUsed: entry.lastUsed || null
});

const handleError = fn => (...params) =>
  fn(...params).catch(error => {
    const message = error?.response?.data?.message || error.message || 'Request failed';
    throw new Error(message);
  });

export const auth = {
  getCurrentUser() {
    const raw = localStorage.getItem('helpdesk_user');
    return raw ? JSON.parse(raw) : null;
  },
  isAuthenticated() {
    return !!getToken();
  },
  saveSession(payload) {
    localStorage.setItem('helpdesk_token', payload.token);
    localStorage.setItem('helpdesk_user', JSON.stringify(payload.user));
  },
  clearSession() {
    localStorage.removeItem('helpdesk_token');
    localStorage.removeItem('helpdesk_user');
  },
  signup: handleError(async payload => {
    const res = await client.post(authBaseURL + 'signup', payload);
    return res.data;
  }),
  login: handleError(async payload => {
    const res = await client.post(authBaseURL + 'login', payload);
    return res.data;
  }),
  logout: handleError(async () => {
    const res = await client.post(authBaseURL + 'logout');
    auth.clearSession();
    return res.data;
  }),
  forgotPassword: handleError(async payload => {
    const res = await client.post(authBaseURL + 'forgot-password', payload);
    return res.data;
  }),
  resetPassword: handleError(async payload => {
    const res = await client.post(authBaseURL + 'reset-password', payload);
    return res.data;
  })
};

export const api = {
  getWord: handleError(async id => {
    const res = await client.get(baseURL + id);
    return normalizeEntry(res.data || {});
  }),
  getWords: handleError(async () => {
    const res = await client.get(baseURL);
    return (res.data || []).map(normalizeEntry);
  }),
  deleteWord: handleError(async id => {
    const res = await client.delete(baseURL + id);
    return res.data;
  }),
  createWord: handleError(async payload => {
    const res = await client.post(baseURL, payload);
    return res.data;
  }),
  updateWord: handleError(async payload => {
    const res = await client.put(baseURL + payload._id, payload);
    return res.data;
  }),
  markWordUsed: handleError(async id => {
    const res = await client.patch(baseURL + id + '/use');
    return normalizeEntry(res.data || {});
  })
};

export const tickets = {
  createTicket: handleError(async payload => {
    const res = await client.post(ticketBaseURL, payload);
    return res.data;
  }),
  getTickets: handleError(async () => {
    const res = await client.get(ticketBaseURL);
    return res.data || [];
  }),
  getTicketHistory: handleError(async () => {
    const res = await client.get(ticketBaseURL + 'history');
    return res.data || [];
  }),
  resolveTicket: handleError(async id => {
    const res = await client.patch(ticketBaseURL + id + '/resolve');
    return res.data;
  }),
  respondToTicket: handleError(async (id, agentResponse) => {
    const res = await client.patch(ticketBaseURL + id + '/respond', { agentResponse });
    return res.data;
  })
};