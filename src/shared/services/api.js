const API_BASE = import.meta.env.VITE_API_URL || "/api";

const getHeaders = () => {
  const token = localStorage.getItem("zion_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: { ...getHeaders(), ...options.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "API request failed");
  return data;
}

export const api = {
  // Auth & Profile
  register: (payload) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  verifyOtp: (email, otp) =>
    request("/auth/verify-otp", { method: "POST", body: JSON.stringify({ email, otp }) }),
  forgotPassword: (email) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  verifyResetOtp: (email, otp) =>
    request('/auth/verify-reset-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),
  resetPassword: (resetToken, newPassword) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ resetToken, newPassword }),
    }),
  getMe: () => request("/auth/me"),
  updateProfile: (payload) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),
  changePassword: (payload) =>
    request("/auth/password", { method: "PUT", body: JSON.stringify(payload) }),
  uploadKyc: (payload) =>
    request("/auth/kyc", { method: "POST", body: JSON.stringify(payload) }),

  // Currencies & Watchlist
  getLiveRates: (refresh = false) =>
    request(`/currencies/live${refresh ? "?refresh=true" : ""}`),
  getHistoricalRates: (range = "30D", codes = []) => {
    const params = new URLSearchParams({ range });
    if (Array.isArray(codes) && codes.length) {
      params.set("currencies", codes.join(","));
    }
    return request(`/currencies/history?${params.toString()}`);
  },
  getCurrencies: () => request("/currencies"),
  toggleWatchlist: (currency_code) =>
    request("/currencies/watchlist/toggle", {
      method: "PUT",
      body: JSON.stringify({ currency_code }),
    }),

  // Exchange Enquiries
  getExchanges: () => request("/exchanges"),
  createExchange: (payload) =>
    request("/exchanges", { method: "POST", body: JSON.stringify(payload) }),
  assignExchange: (id, assigned_to) =>
    request(`/exchanges/${id}/assign`, {
      method: "PATCH",
      body: JSON.stringify({ assigned_to }),
    }),
  updateExchangeStatus: (id, payload) =>
    request(`/exchanges/${id}/status`, { method: "PATCH", body: JSON.stringify(payload) }),

  // Subscriptions
  getPlans: () => request("/subscriptions"),
  createPlan: (payload) =>
    request("/subscriptions", { method: "POST", body: JSON.stringify(payload) }),
  updatePlan: (id, payload) =>
    request(`/subscriptions/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  activatePlan: (planId) => request(`/subscriptions/activate/${planId}`, { method: "POST" }),

  // Alerts & Notifications
  getAlerts: () => request("/alerts"),
  createAlert: (payload) =>
    request("/alerts", { method: "POST", body: JSON.stringify(payload) }),
  updateAlertStatus: (id, alert_status) =>
    request(`/alerts/${id}/status`, { method: "PATCH", body: JSON.stringify({ alert_status }) }),
  getNotifications: () => request("/alerts/notifications"),
  markAllNotificationsRead: () =>
    request("/alerts/notifications/read-all", { method: "PATCH" }),

  // Support & Admin
  getServiceCharges: () => request("/support-admin/charges"),
  updateServiceCharge: (payload) =>
    request("/support-admin/charges", { method: "PUT", body: JSON.stringify(payload) }),
  getTickets: () => request("/support-admin/tickets"),
  createTicket: (payload) =>
    request("/support-admin/tickets", { method: "POST", body: JSON.stringify(payload) }),
  updateTicket: (id, payload) =>
    request(`/support-admin/tickets/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  getUsers: () => request("/support-admin/users"),
  getUserDetail: (id) => request(`/support-admin/users/${id}`),
  updateUserKyc: (id, verification_status) =>
    request(`/support-admin/users/${id}/kyc`, {
      method: "PATCH",
      body: JSON.stringify({ verification_status }),
    }),
  updateUserStatus: (id, account_status) =>
    request(`/support-admin/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ account_status }),
    }),
  getLogs: () => request("/support-admin/logs"),
  getAuditLogs: () => request("/support-admin/logs"),
};