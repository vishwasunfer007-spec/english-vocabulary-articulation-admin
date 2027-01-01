import axios from 'axios';

const LIVE_API_URL = 'https://english-vocabulary-articulation-api.vercel.app/api/v1';
const LOCAL_API_URL = 'http://localhost:5000/api/v1';
const USE_LOCAL_API = import.meta.env.VITE_USE_LOCAL_API === 'true';

const API_BASE_URL = USE_LOCAL_API
  ? import.meta.env.VITE_LOCAL_API_URL || LOCAL_API_URL
  : import.meta.env.VITE_API_URL || LIVE_API_URL;

const TOKEN_KEY = 'eva_admin_access_token';
const REFRESH_KEY = 'eva_admin_refresh_token';
const ADMIN_USER_KEY = 'eva_admin_user';

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const getStoredAdmin = () => {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
export const saveTokens = ({ accessToken, refreshToken }) => {
  if (accessToken) localStorage.setItem(TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
};
export const saveStoredAdmin = (user) => {
  if (user) localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
};
export const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuth =
      original?.url?.includes('/auth/login') || original?.url?.includes('/auth/refresh');
    if (error?.response?.status === 401 && original && !original._retry && !isAuth) {
      const refreshToken = localStorage.getItem(REFRESH_KEY);
      if (!refreshToken) {
        clearTokens();
        return Promise.reject(error);
      }
      original._retry = true;
      try {
        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const tokens = res.data?.data?.tokens;
        if (!tokens?.accessToken) throw new Error('Refresh failed');
        saveTokens(tokens);
        original.headers.Authorization = `Bearer ${tokens.accessToken}`;
        return api(original);
      } catch (refreshError) {
        const status = refreshError?.response?.status;
        if (status === 401 || status === 403) {
          clearTokens();
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const loginAdmin = async ({ email, password }) => {
  const { data } = await api.post('/auth/login', { email, password });
  const { user, tokens } = data.data;
  if (user.role !== 'admin') {
    throw new Error('This account does not have admin access.');
  }
  saveTokens(tokens);
  saveStoredAdmin(user);
  return user;
};

export const fetchCurrentAdmin = async () => {
  const { data } = await api.get('/users/me');
  if (data.data.role !== 'admin') {
    clearTokens();
    throw new Error('Admin role required.');
  }
  saveStoredAdmin(data.data);
  return data.data;
};

export const logoutAdmin = async () => {
  try {
    await api.post('/auth/logout', { refreshToken: localStorage.getItem(REFRESH_KEY) });
  } catch {
    // Clear local session regardless.
  } finally {
    clearTokens();
  }
};

// ── Stats & Integrations ─────────────────────────────────────────────────────
export const fetchAdminStats = async () => (await api.get('/admin/stats')).data.data;
export const fetchIntegrations = async () => (await api.get('/health/integrations')).data.data;

// ── Vocabulary CRUD ──────────────────────────────────────────────────────────
export const fetchAdminWords = async (params = {}) =>
  (await api.get('/admin/words', { params })).data.data;
export const createAdminWord = async (payload) =>
  (await api.post('/admin/words', payload)).data.data;
export const updateAdminWord = async (id, payload) =>
  (await api.patch(`/admin/words/${id}`, payload)).data.data;
export const deleteAdminWord = async (id) =>
  (await api.delete(`/admin/words/${id}`)).data.data;

// ── Users ────────────────────────────────────────────────────────────────────
export const fetchAdminUsers = async (params = {}) =>
  (await api.get('/admin/users', { params })).data.data;
export const updateAdminUser = async (id, payload) =>
  (await api.patch(`/admin/users/${id}`, payload)).data.data;

// ── Quizzes ──────────────────────────────────────────────────────────────────
export const fetchAdminQuizzes = async () => (await api.get('/admin/quizzes')).data.data;
export const createAdminQuiz = async (payload) =>
  (await api.post('/admin/quizzes', payload)).data.data;
export const updateAdminQuiz = async (id, payload) =>
  (await api.patch(`/admin/quizzes/${id}`, payload)).data.data;
export const deleteAdminQuiz = async (id) =>
  (await api.delete(`/admin/quizzes/${id}`)).data.data;

// ── Challenges ───────────────────────────────────────────────────────────────
export const fetchAdminChallenges = async () => (await api.get('/admin/challenges')).data.data;
export const updateAdminChallenge = async (id, payload) =>
  (await api.patch(`/admin/challenges/${id}`, payload)).data.data;

// ── Pilot Feedback ───────────────────────────────────────────────────────────
export const fetchAdminFeedback = async () => (await api.get('/admin/feedback')).data.data;

export default api;
