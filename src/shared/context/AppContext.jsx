import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEMO_USERS,
  INITIAL_CURRENCIES,
  INITIAL_SUBSCRIPTION_PLANS,
  INITIAL_SERVICE_CHARGES,
  INITIAL_EXCHANGE_REQUESTS,
  INITIAL_ALERTS,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';
import { api } from '../services/api';

const AppContext = createContext();

function getSavedUser() {
  try {
    const raw = localStorage.getItem('zion_forex_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function hasSavedToken() {
  try {
    return Boolean(localStorage.getItem('zion_token'));
  } catch {
    return false;
  }
}

function formatShortDate(dateVal) {
  if (!dateVal) return 'Today';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTimeAgo(dateVal) {
  if (!dateVal) return 'Just now';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  const diffMins = Math.max(0, Math.floor((Date.now() - d.getTime()) / 60000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return `${Math.floor(diffHrs / 24)}d ago`;
}

function normalizePlan(p) {
  return {
    ...p,
    plan_price: Number(p.plan_price ?? 0),
    discount_percentage: Number(p.discount_percentage ?? 0),
    popular: p.popular ?? p.plan_name === 'Gold',
    benefits: Array.isArray(p.benefits) ? p.benefits : [],
  };
}

function normalizeExchange(req) {
  const fromCurr = String(req.from_currency || 'USD').toUpperCase();
  const toCurr = String(req.to_currency || 'INR').toUpperCase();
  const amount = Number(req.from_amount ?? 0);
  const rate = Number(req.exchange_rate ?? req.applied_rate ?? 0);
  const fee = Number(req.service_charge ?? req.net_fee ?? 0);
  const discount = Number(req.discount_amount ?? 0);
  const baseFee = Number(req.base_fee ?? fee + discount);
  const computedFromInr = fromCurr === 'INR' && rate > 0 ? amount * rate : 0;
  const estAmt = Number(
    req.estimated_amount ?? (fromCurr === 'INR' ? computedFromInr : req.estimated_inr) ?? 0
  );

  return {
    ...req,
    from_currency: fromCurr,
    to_currency: toCurr,
    from_amount: amount,
    applied_rate: rate,
    exchange_rate: rate,
    base_fee: baseFee,
    net_fee: fee,
    service_charge: fee,
    discount_amount: discount,
    estimated_inr: Number(req.estimated_inr ?? (fromCurr === 'INR' ? amount : estAmt) ?? 0),
    estimated_amount: estAmt,
    purpose_notes: req.purpose_notes ?? req.notes ?? '',
    notes: req.notes ?? req.purpose_notes ?? '',
    customer_name: req.customer_name || req.user_id?.full_name || 'Customer',
    created_at: req.created_at || formatShortDate(req.createdAt),
  };
}

function normalizeNotification(n) {
  return {
    ...n,
    notification_message: n.notification_message || n.message || '',
    notification_type: n.notification_type || 'enquiry',
    is_read: Boolean(n.is_read),
    time_ago: n.time_ago || formatTimeAgo(n.createdAt),
  };
}

export function AppProvider({ children }) {
  const hasTokenOnBoot = hasSavedToken();

  const [users, setUsers] = useState(() => (hasTokenOnBoot ? [] : DEMO_USERS));
  const [currentUser, setCurrentUser] = useState(getSavedUser);
  const [currencies, setCurrencies] = useState(INITIAL_CURRENCIES);
  const [liveMeta, setLiveMeta] = useState({
    isLive: false,
    loading: false,
    rateDate: null,
    source: 'Demo Cache',
  });
  const [watchlist, setWatchlist] = useState(['USD', 'EUR', 'GBP']);
  const [plans, setPlans] = useState(INITIAL_SUBSCRIPTION_PLANS);
  const [activePlanId, setActivePlanId] = useState('plan_basic');
  const [serviceCharges, setServiceCharges] = useState(INITIAL_SERVICE_CHARGES);
  const [exchangeRequests, setExchangeRequests] = useState(() =>
    hasTokenOnBoot ? [] : INITIAL_EXCHANGE_REQUESTS
  );
  const [rateAlerts, setRateAlerts] = useState(() =>
    hasTokenOnBoot ? [] : INITIAL_ALERTS
  );
  const [notifications, setNotifications] = useState(() =>
    hasTokenOnBoot ? [] : INITIAL_NOTIFICATIONS
  );
  const [syncingData, setSyncingData] = useState(hasTokenOnBoot);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');

  const isAuthenticated = Boolean(currentUser);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

  // Sync user data, plans, charges, enquiries, alerts & notifications from MongoDB Atlas
  const syncBackendData = useCallback(async (userObj = null) => {
    const token = localStorage.getItem('zion_token');
    if (!token) {
      setSyncingData(false);
      return;
    }

    setSyncingData(true);
    try {
      const [meRes, plansRes, exRes, alertsRes, notifRes, chargesRes] = await Promise.allSettled([
        userObj ? Promise.resolve(userObj) : api.getMe(),
        api.getPlans(),
        api.getExchanges(),
        api.getAlerts(),
        api.getNotifications(),
        api.getServiceCharges(),
      ]);

      let resolvedUser = userObj;
      if (meRes.status === 'fulfilled' && meRes.value) {
        resolvedUser = meRes.value;
        setCurrentUser(resolvedUser);
        try {
          localStorage.setItem('zion_forex_user', JSON.stringify(resolvedUser));
        } catch {
          // ignore storage errors
        }
        if (Array.isArray(resolvedUser.watchlist)) {
          setWatchlist(resolvedUser.watchlist);
        }
      }

      if (plansRes.status === 'fulfilled' && Array.isArray(plansRes.value) && plansRes.value.length) {
        const normalizedPlans = plansRes.value.map(normalizePlan);
        setPlans(normalizedPlans);
        const rawPlanId =
          resolvedUser?.active_plan_id?._id ||
          resolvedUser?.active_plan_id ||
          '';
        const matchedPlan = rawPlanId
          ? normalizedPlans.find((p) => String(p._id) === String(rawPlanId))
          : null;
        const defaultPlan =
          matchedPlan ||
          normalizedPlans.find((p) => Number(p.plan_price) === 0 || p.plan_name === 'Basic') ||
          normalizedPlans[0];
        setActivePlanId(defaultPlan._id);
      }

      if (exRes.status === 'fulfilled' && Array.isArray(exRes.value)) {
        setExchangeRequests(exRes.value.map(normalizeExchange));
      }

      if (alertsRes.status === 'fulfilled' && Array.isArray(alertsRes.value)) {
        setRateAlerts(alertsRes.value);
      }

      if (notifRes.status === 'fulfilled' && Array.isArray(notifRes.value)) {
        setNotifications(notifRes.value.map(normalizeNotification));
      }

      if (chargesRes.status === 'fulfilled' && Array.isArray(chargesRes.value) && chargesRes.value.length) {
        setServiceCharges(chargesRes.value);
      }

      if (resolvedUser?.role === 'admin' || resolvedUser?.role === 'employee') {
        api
          .getUsers()
          .then((list) => {
            if (Array.isArray(list)) setUsers(list);
          })
          .catch(() => {});
      }
    } finally {
      setSyncingData(false);
    }
  }, []);

  // Re-hydrate from MongoDB on page reload if a valid JWT is stored
  useEffect(() => {
    if (hasSavedToken()) {
      syncBackendData();
    }
  }, [syncBackendData]);

  // Fetch live INR rates from Express -> Frankfurter v2 (falls back to mockData if offline)
  const refreshLiveRates = useCallback(
    async (force = false) => {
      setLiveMeta((prev) => ({ ...prev, loading: true }));
      try {
        const res = await api.getLiveRates(force);
        if (res?.currencies?.length) {
          setCurrencies((prev) =>
            prev.map((item) => {
              const live = res.currencies.find((c) => c.currency_code === item.currency_code);
              if (!live) return item;
              const liveRate = Number(live.current_rate ?? item.current_rate);
              const pct = Number(live.change_24h ?? item.change_percent ?? 0);
              const prevClose = Number((liveRate / (1 + pct / 100)).toFixed(2));
              return {
                ...item,
                current_rate: liveRate,
                change_percent: pct,
                high: live.high_24h,
                low: live.low_24h,
                open: prevClose,
                prev_close: prevClose,
                open_rate: prevClose,
                previous_close: prevClose,
                rate_date: live.rate_date,
                source: res.fallback ? 'Offline Fallback' : 'Live · Frankfurter',
              };
            })
          );
          setLiveMeta({
            isLive: !res.fallback,
            loading: false,
            rateDate: res.rate_date || null,
            source: res.fallback ? 'Offline Fallback' : 'Live · Frankfurter',
          });
          if (force) showToast('Live INR exchange rates refreshed.');
        }
      } catch {
        setLiveMeta((prev) => ({
          ...prev,
          isLive: false,
          loading: false,
          source: 'Demo Cache',
        }));
      }
    },
    [showToast]
  );

  // Load live rates on startup and refresh every 15 minutes
  useEffect(() => {
    refreshLiveRates(false);
    const timer = setInterval(() => refreshLiveRates(false), 15 * 60 * 1000);
    return () => clearInterval(timer);
  }, [refreshLiveRates]);

  // Automatically check active target-rate alerts whenever rates or alerts update
  useEffect(() => {
    if (!currencies.length || !rateAlerts.length) return;

    const rateMap = {};
    currencies.forEach((c) => {
      rateMap[c.currency_code] = Number(c.current_rate);
    });

    const newlyTriggered = [];
    const updatedAlerts = rateAlerts.map((alert) => {
      const rawStatus = alert.alert_status || alert.status || '';
      if (rawStatus.toLowerCase() !== 'active') return alert;

      const code = alert.from_currency || alert.currency_code;
      const liveRate = rateMap[code];
      const target = Number(alert.target_rate);
      if (!liveRate || !target) return alert;

      const cond = (alert.alert_condition || alert.condition || 'above').toLowerCase();
      const isBelow = cond.includes('below') || cond.includes('<=') || cond === '<';
      const hit = isBelow ? liveRate <= target : liveRate >= target;

      if (!hit) return alert;

      const nextStatus = rawStatus[0] === rawStatus[0].toUpperCase() ? 'Triggered' : 'triggered';
      newlyTriggered.push({ alert, code, liveRate, target, isBelow, nextStatus });

      return {
        ...alert,
        ...(alert.alert_status !== undefined ? { alert_status: nextStatus } : {}),
        ...(alert.status !== undefined ? { status: nextStatus } : {}),
      };
    });

    if (newlyTriggered.length > 0) {
      setRateAlerts(updatedAlerts);
      if (hasSavedToken()) {
        newlyTriggered.forEach(({ alert, nextStatus }) => {
          if (alert._id && !String(alert._id).startsWith('alt_')) {
            api.updateAlertStatus(alert._id, nextStatus).catch(() => {});
          }
        });
      }
      setNotifications((prev) => [
        ...newlyTriggered.map(({ alert, code, liveRate, target, isBelow }, idx) => ({
          _id: 'not_alert_' + Date.now() + '_' + idx,
          user_id: currentUser ? currentUser._id : 'usr_cust_001',
          alert_id: alert._id,
          notification_message:
            'Target rate hit: 1 ' +
            code +
            ' reached ₹' +
            liveRate.toFixed(2) +
            ' (target ' +
            (isBelow ? 'below' : 'above') +
            ' ₹' +
            target.toFixed(2) +
            '). Notification only—no automatic trade.',
          notification_type: 'alert',
          is_read: false,
          time_ago: 'Just now',
        })),
        ...prev,
      ]);
      showToast(
        'Rate Alert Triggered: ' +
          newlyTriggered[0].code +
          '/INR hit ₹' +
          newlyTriggered[0].liveRate.toFixed(2)
      );
    }
  }, [currencies, rateAlerts, currentUser, showToast]);

  // Step 1 of MongoDB Login: validate password & generate/email 6-digit OTP
  const verifyCredentials = async (email, password) => {
    try {
      const res = await api.login(email.trim(), password);
      const delivery = res.delivery || (res.demo_otp ? 'demo' : 'email');
      return {
        ok: true,
        email: res.email || email.trim().toLowerCase(),
        requires2FA: true,
        delivery,
        otpCode: res.demo_otp || '',
        message: res.message || '',
      };
    } catch (err) {
      return { ok: false, error: err.message || 'Invalid email or password.' };
    }
  };

  // Step 2 of MongoDB Login: verify 6-digit OTP, save JWT & sync MongoDB collections
  const verifyOtpLogin = async (email, otp) => {
    try {
      const res = await api.verifyOtp(email.trim(), otp.trim());
      if (res.token) {
        localStorage.setItem('zion_token', res.token);
      }
      setUsers([]);
      setExchangeRequests([]);
      setRateAlerts([]);
      setNotifications([]);
      setCurrentUser(res.user);
      try {
        localStorage.setItem('zion_forex_user', JSON.stringify(res.user));
      } catch {
        // ignore storage errors
      }
      await syncBackendData(res.user);
      showToast('Welcome back, ' + res.user.full_name + '!');
      return { ok: true, user: res.user };
    } catch (err) {
      return { ok: false, error: err.message || 'Invalid or expired 6-digit OTP.' };
    }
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

  // Register new customer in MongoDB, then issue 6-digit 2FA OTP to complete login
  const registerCustomer = async ({ full_name, email, phone, password }) => {
    try {
      await api.register({
        full_name: full_name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });
      const loginRes = await api.login(email.trim().toLowerCase(), password);
      const delivery = loginRes.delivery || (loginRes.demo_otp ? 'demo' : 'email');
      showToast(
        delivery === 'email'
          ? 'Account created! Check your inbox for the 6-digit verification code.'
          : 'Account created! Enter the 6-digit code to sign in.'
      );
      return {
        ok: true,
        email: loginRes.email || email.trim().toLowerCase(),
        requires2FA: true,
        delivery,
        otpCode: loginRes.demo_otp || '',
        message: loginRes.message || '',
      };
    } catch (err) {
      return { ok: false, error: err.message || 'Registration failed.' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setUsers([]);
    setExchangeRequests([]);
    setRateAlerts([]);
    setNotifications([]);
    setSyncingData(false);
    try {
      localStorage.removeItem('zion_forex_user');
      localStorage.removeItem('zion_token');
    } catch {
      // ignore storage errors
    }
    showToast('You have been logged out.');
  };

  const activePlan =
    plans.find((p) => String(p._id) === String(activePlanId)) ||
    plans.find((p) => Number(p.plan_price) === 0 || p.plan_name === 'Basic') ||
    plans[0] ||
    INITIAL_SUBSCRIPTION_PLANS[0];

  const toggleWatchlist = async (currencyCode) => {
    const exists = watchlist.includes(currencyCode);
    setWatchlist((prev) =>
      exists ? prev.filter((c) => c !== currencyCode) : [...prev, currencyCode]
    );
    showToast(
      exists
        ? 'Removed ' + currencyCode + ' from Watchlist'
        : 'Added ' + currencyCode + ' to Watchlist'
    );

    if (hasSavedToken()) {
      try {
        const res = await api.toggleWatchlist(currencyCode);
        if (Array.isArray(res?.watchlist)) setWatchlist(res.watchlist);
      } catch {
        // keep optimistic UI state if offline
      }
    }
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

  const submitExchangeRequest = async (payload) => {
    if (hasSavedToken()) {
      try {
        const created = await api.createExchange({
          ...payload,
          contact_phone: payload.contact_phone || (currentUser ? currentUser.phone : ''),
        });
        const normalized = normalizeExchange(created);
        setExchangeRequests((prev) => [normalized, ...prev]);
        api
          .getNotifications()
          .then((list) => {
            if (Array.isArray(list)) setNotifications(list.map(normalizeNotification));
          })
          .catch(() => {});
        showToast(
          'Exchange Enquiry ' +
            normalized.reference_number +
            ' saved! Representative will confirm soon.'
        );
        return normalized;
      } catch (err) {
        showToast(err.message || 'Could not save enquiry to server.');
        return null;
      }
    }

    // Fallback when viewing without a backend JWT
    const refNo = 'ZF-2026-' + (101 + exchangeRequests.length);
    const newReq = {
      _id: 'req_' + Date.now(),
      reference_number: refNo,
      user_id: currentUser ? currentUser._id : 'usr_cust_001',
      customer_name: currentUser ? currentUser.full_name : 'Customer',
      contact_phone: payload.contact_phone || (currentUser ? currentUser.phone : ''),
      ...payload,
      request_status: 'pending',
      created_at: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setExchangeRequests((prev) => [newReq, ...prev]);
    showToast('Exchange Enquiry ' + refNo + ' submitted!');
    return newReq;
  };

  const activatePlan = async (planId) => {
    const chosen = plans.find((p) => String(p._id) === String(planId));
    if (!chosen) return;
    const prevPlanId = activePlanId;
    setActivePlanId(planId);

    if (hasSavedToken()) {
      try {
        await api.activatePlan(planId);
        setCurrentUser((prev) => {
          if (!prev) return prev;
          const updated = { ...prev, active_plan_id: chosen };
          try {
            localStorage.setItem('zion_forex_user', JSON.stringify(updated));
          } catch {
            // ignore storage errors
          }
          return updated;
        });
      } catch (err) {
        setActivePlanId(prevPlanId);
        showToast(err.message || 'Could not activate plan.');
        return;
      }
    }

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
        verifyOtpLogin,
        completeLogin,
        registerCustomer,
        logout,
        syncBackendData,
        syncingData,
        currencies,
        setCurrencies,
        liveMeta,
        refreshLiveRates,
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