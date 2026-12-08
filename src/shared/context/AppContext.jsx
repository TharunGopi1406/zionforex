import { createContext, useContext, useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_CURRENCIES,
  INITIAL_SUBSCRIPTION_PLANS,
  INITIAL_SERVICE_CHARGES,
  INITIAL_EXCHANGE_REQUESTS,
  INITIAL_ALERTS,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';

const AppContext = createContext();

function getSavedUser() {
  try {
    const raw = localStorage.getItem('zion_forex_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState(DEMO_USERS);
  const [currentUser, setCurrentUser] = useState(getSavedUser);
  const [currencies, setCurrencies] = useState(INITIAL_CURRENCIES);
  const [watchlist, setWatchlist] = useState(['USD', 'EUR', 'GBP']);
  const [plans, setPlans] = useState(INITIAL_SUBSCRIPTION_PLANS);
  const [activePlanId, setActivePlanId] = useState('plan_basic');
  const [serviceCharges, setServiceCharges] = useState(INITIAL_SERVICE_CHARGES);
  const [exchangeRequests, setExchangeRequests] = useState(INITIAL_EXCHANGE_REQUESTS);
  const [rateAlerts, setRateAlerts] = useState(INITIAL_ALERTS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');

  const isAuthenticated = Boolean(currentUser);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const verifyCredentials = (email, password) => {
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    if (found.account_status === 'suspended') {
      return { ok: false, error: 'This account is suspended. Please contact Zion Forex support.' };
    }
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    return { ok: true, user: found, requires2FA: found.two_fa_enabled, otpCode };
  };

  const completeLogin = (user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('zion_forex_user', JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
    showToast('Welcome back, ' + user.full_name + '!');
  };

  const registerCustomer = ({ full_name, email, phone, password }) => {
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      _id: 'usr_cust_' + Date.now(),
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      role: 'customer',
      account_status: 'active',
      verification_status: 'pending',
      two_fa_enabled: true,
    };
    setUsers((prev) => [...prev, newUser]);
    completeLogin(newUser);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('zion_forex_user');
    } catch {
      // ignore storage errors
    }
    showToast('You have been logged out.');
  };

  const activePlan = plans.find((p) => p._id === activePlanId) || plans[0];

  const toggleWatchlist = (currencyCode) => {
    setWatchlist((prev) => {
      const exists = prev.includes(currencyCode);
      showToast(
        exists
          ? 'Removed ' + currencyCode + ' from Watchlist'
          : 'Added ' + currencyCode + ' to Watchlist'
      );
      return exists ? prev.filter((c) => c !== currencyCode) : [...prev, currencyCode];
    });
  };

  const getApplicableCharge = (grossInr) => {
    const baseCharge = serviceCharges[0] || { charge_type: 'flat', charge_value: 50 };
    const rawFee =
      baseCharge.charge_type === 'percentage'
        ? (grossInr * baseCharge.charge_value) / 100
        : baseCharge.charge_value;
    const discount = (rawFee * activePlan.discount_percentage) / 100;
    return {
      rawFee: Number(rawFee.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      finalFee: Number((rawFee - discount).toFixed(2)),
    };
  };

  const submitExchangeRequest = (payload) => {
    const refNo = 'ZF-2026-' + (101 + exchangeRequests.length);
    const newReq = {
      _id: 'req_' + Date.now(),
      reference_number: refNo,
      user_id: currentUser ? currentUser._id : 'usr_cust_001',
      customer_name: currentUser ? currentUser.full_name : 'Customer',
      contact_phone: payload.contact_phone || (currentUser ? currentUser.phone : ''),
      ...payload,
      request_status: 'Pending Review',
      created_at: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setExchangeRequests((prev) => [newReq, ...prev]);
    setNotifications((prev) => [
      {
        _id: 'not_' + Date.now(),
        user_id: currentUser ? currentUser._id : 'usr_cust_001',
        alert_id: null,
        notification_message:
          'Enquiry ' + refNo + ' submitted. A Zion Forex representative will contact you shortly.',
        notification_type: 'enquiry',
        is_read: false,
        time_ago: 'Just now',
      },
      ...prev,
    ]);
    showToast('Exchange Enquiry ' + refNo + ' submitted! Representative will confirm soon.');
    return newReq;
  };

  const activatePlan = (planId) => {
    const chosen = plans.find((p) => p._id === planId);
    if (!chosen) return;
    setActivePlanId(planId);
    showToast(
      chosen.plan_name +
        ' plan activated (' +
        chosen.discount_percentage +
        '% fee discount applied).'
    );
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <AppContext.Provider
      value={{
        users,
        setUsers,
        currentUser,
        setCurrentUser,
        isAuthenticated,
        verifyCredentials,
        completeLogin,
        registerCustomer,
        logout,
        currencies,
        setCurrencies,
        watchlist,
        toggleWatchlist,
        plans,
        setPlans,
        activePlan,
        activatePlan,
        serviceCharges,
        setServiceCharges,
        getApplicableCharge,
        exchangeRequests,
        setExchangeRequests,
        submitExchangeRequest,
        rateAlerts,
        setRateAlerts,
        notifications,
        setNotifications,
        unreadCount,
        searchQuery,
        setSearchQuery,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && <div className="toast">{toast}</div>}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
