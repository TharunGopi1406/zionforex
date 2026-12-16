const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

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
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  verifyOtp: (email, otp) =>
    request("/auth/verify-otp", { method: "POST", body: JSON.stringify({ email, otp }) }),
  getMe: () => request("/auth/me"),
  updateProfile: (payload) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),
  uploadKyc: (payload) =>
    request("/auth/kyc", { method: "POST", body: JSON.stringify(payload) }),

  // Currencies & Watchlist
// Currencies & Watchlist
  getLiveRates: (refresh = false) =>
    request(`/currencies/live${refresh ? "?refresh=true" : ""}`),
  getHistoricalRates: (range = "30D") =>
    request(`/currencies/history?range=${encodeURIComponent(range)}`),
  getCurrencies: () => request("/currencies"),
  toggleWatchlist: (currency_code) =>
    request("/currencies/watchlist/toggle", { method: "PUT", body: JSON.stringify({ currency_code }) }),

  // Exchange Enquiries
  getExchanges: () => request("/exchanges"),
  createExchange: (payload) =>
    request("/exchanges", { method: "POST", body: JSON.stringify(payload) }),
  updateExchangeStatus: (id, payload) =>
    request(`/exchanges/${id}/status`, { method: "PATCH", body: JSON.stringify(payload) }),

  // Subscriptions
  getPlans: () => request("/subscriptions"),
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
  getTickets: () => request("/support-admin/tickets"),
  createTicket: (payload) =>
    request("/support-admin/tickets", { method: "POST", body: JSON.stringify(payload) }),
  updateTicket: (id, payload) =>
    request(`/support-admin/tickets/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  getUsers: () => request("/support-admin/users"),
  updateUserKyc: (id, verification_status) =>
    request(`/support-admin/users/${id}/kyc`, { method: "PATCH", body: JSON.stringify({ verification_status }) }),
  updateUserStatus: (id, account_status) =>
    request(`/support-admin/users/${id}/status`, { method: "PATCH", body: JSON.stringify({ account_status }) }),
  getAuditLogs: () => request("/support-admin/logs"),
};