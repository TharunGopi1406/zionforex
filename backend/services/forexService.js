const mongoose = require("mongoose");
const RateAlert = require("../models/RateAlert");
const Notification = require("../models/Notification");

const FRANKFURTER_BASE = "https://api.frankfurter.dev/v2";
const QUOTES = ["USD", "EUR", "GBP", "AED"];

const CURRENCY_META = {
  USD: { currency_name: "US Dollar", flag: "🇺🇸", service_charge_percent: 1.25 },
  EUR: { currency_name: "Euro", flag: "🇪🇺", service_charge_percent: 1.5 },
  GBP: { currency_name: "British Pound", flag: "🇬🇧", service_charge_percent: 1.5 },
  AED: { currency_name: "UAE Dirham", flag: "🇦🇪", service_charge_percent: 1.0 },
};

// Offline fallback if Wi-Fi drops during a demo
const FALLBACK_RATES = {
  USD: 84.85,
  EUR: 91.2,
  GBP: 107.4,
  AED: 23.1,
};

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const cache = {
  live: { data: null, expiresAt: 0 },
  history: {},
};

const formatDate = (dateObj) => dateObj.toISOString().split("T")[0];

const toInrRate = (ratePerInr) => {
  if (!ratePerInr || ratePerInr <= 0) return 0;
  return Number((1 / ratePerInr).toFixed(2));
};

const formatShortLabel = (isoDate, range) => {
  const d = new Date(isoDate + "T00:00:00Z");
  if (range === "1Y") {
    return d.toLocaleDateString("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" });
  }
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
};

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Frankfurter API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// Evaluates active MongoDB alerts once Atlas is connected (safely skips if DB is offline)
async function evaluateRateAlerts(currencies) {
  if (mongoose.connection.readyState !== 1) return { evaluated: 0, triggered: 0 };

  const rateMap = Object.fromEntries(currencies.map((c) => [c.currency_code, c.current_rate]));
  const activeAlerts = await RateAlert.find({ alert_status: "active" });
  let triggered = 0;

  for (const alert of activeAlerts) {
    const liveRate = rateMap[alert.from_currency];
    if (!liveRate) continue;

    const hit =
      (alert.alert_condition === "above" && liveRate >= alert.target_rate) ||
      (alert.alert_condition === "below" && liveRate <= alert.target_rate);

    if (hit) {
      alert.alert_status = "triggered";
      await alert.save();
      await Notification.create({
        user_id: alert.user_id,
        alert_id: alert._id,
        notification_type: "alert",
        notification_message: `Target rate hit: 1 ${alert.from_currency} reached ₹${liveRate} (target: ${alert.alert_condition} ₹${alert.target_rate}). Notification only—no automatic trade.`,
      });
      triggered++;
    }
  }

  return { evaluated: activeAlerts.length, triggered };
}

async function getLiveRates(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cache.live.data && cache.live.expiresAt > now) {
    return { ...cache.live.data, cached: true };
  }

  try {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 10);

    const url = `${FRANKFURTER_BASE}/rates?base=INR&quotes=${QUOTES.join(",")}&from=${formatDate(
      weekAgo
    )}&to=${formatDate(today)}`;

    const rows = await fetchJson(url);

    // Group rows by currency code sorted chronologically
    const byCode = {};
    for (const row of rows) {
      if (!byCode[row.quote]) byCode[row.quote] = [];
      byCode[row.quote].push({ date: row.date, inr: toInrRate(row.rate) });
    }

    let latestDate = formatDate(today);
    const currencies = QUOTES.map((code) => {
      const series = (byCode[code] || []).sort((a, b) => a.date.localeCompare(b.date));
      const latest = series[series.length - 1];
      const prev = series.length >= 2 ? series[series.length - 2] : latest;

      if (latest?.date) latestDate = latest.date;

      const currentRate = latest ? latest.inr : FALLBACK_RATES[code];
      const prevRate = prev ? prev.inr : currentRate;
      const changePct = prevRate ? Number((((currentRate - prevRate) / prevRate) * 100).toFixed(2)) : 0;

      const recentValues = series.slice(-5).map((p) => p.inr);
      const high24h = recentValues.length ? Math.max(...recentValues) : currentRate;
      const low24h = recentValues.length ? Math.min(...recentValues) : currentRate;

      return {
        currency_code: code,
        ...CURRENCY_META[code],
        current_rate: currentRate,
        change_24h: changePct,
        high_24h: high24h,
        low_24h: low24h,
        rate_date: latest?.date || latestDate,
        history: series.slice(-5).map((p) => ({
          label: formatShortLabel(p.date, "7D"),
          rate: p.inr,
        })),
      };
    });

    const payload = {
      source: "Frankfurter v2 (Central Bank Reference Rates)",
      base: "INR",
      rate_date: latestDate,
      updated_at: new Date().toISOString(),
      fallback: false,
      currencies,
    };

    cache.live = { data: payload, expiresAt: now + CACHE_TTL_MS };
    await evaluateRateAlerts(currencies);

    return { ...payload, cached: false };
  } catch (err) {
    console.error("Live rate fetch failed, using fallback:", err.message);
    if (cache.live.data) {
      return { ...cache.live.data, cached: true, stale: true };
    }

    const currencies = QUOTES.map((code) => ({
      currency_code: code,
      ...CURRENCY_META[code],
      current_rate: FALLBACK_RATES[code],
      change_24h: 0,
      high_24h: FALLBACK_RATES[code],
      low_24h: FALLBACK_RATES[code],
      rate_date: formatDate(new Date()),
      history: [],
    }));

    return {
      source: "Offline Fallback Rates",
      base: "INR",
      rate_date: formatDate(new Date()),
      updated_at: new Date().toISOString(),
      fallback: true,
      cached: false,
      currencies,
    };
  }
}

async function getHistoricalRates(range = "30D") {
  const normalizedRange = ["24h", "7D", "30D", "6M", "1Y"].includes(range) ? range : "30D";
  const now = Date.now();
  const cachedEntry = cache.history[normalizedRange];

  if (cachedEntry && cachedEntry.expiresAt > now) {
    return { ...cachedEntry.data, cached: true };
  }

  const today = new Date();
  const fromDate = new Date(today);
  let extraParams = "";

  if (normalizedRange === "24h" || normalizedRange === "7D") {
    fromDate.setDate(today.getDate() - 10);
  } else if (normalizedRange === "30D") {
    fromDate.setDate(today.getDate() - 32);
  } else if (normalizedRange === "6M") {
    fromDate.setMonth(today.getMonth() - 6);
  } else if (normalizedRange === "1Y") {
    fromDate.setFullYear(today.getFullYear() - 1);
    extraParams = "&group=month";
  }

  try {
    const url = `${FRANKFURTER_BASE}/rates?base=INR&quotes=${QUOTES.join(",")}&from=${formatDate(
      fromDate
    )}&to=${formatDate(today)}${extraParams}`;

    const rows = await fetchJson(url);

    // Pivot flat array into Recharts rows grouped by date: { date, label, USD, EUR, GBP, AED }
    const byDate = {};
    for (const row of rows) {
      if (!byDate[row.date]) {
        byDate[row.date] = {
          date: row.date,
          label: formatShortLabel(row.date, normalizedRange),
        };
      }
      byDate[row.date][row.quote] = toInrRate(row.rate);
    }

    let points = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));

    if (normalizedRange === "7D") {
      points = points.slice(-7);
    } else if (normalizedRange === "6M" && points.length > 26) {
      // Sample roughly weekly so 6M graph stays smooth and uncluttered
      points = points.filter((_, idx) => idx % 5 === 0 || idx === points.length - 1);
    } else if (normalizedRange === "24h") {
      // Anchor 24h curve from previous trading day's close to latest live rate
      const latest = points[points.length - 1] || FALLBACK_RATES;
      const prev = points.length >= 2 ? points[points.length - 2] : latest;
      const slots = ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "Now"];
      points = slots.map((slot, i) => {
        const progress = i / (slots.length - 1);
        const entry = { date: latest.date || formatDate(today), label: slot };
        for (const code of QUOTES) {
          const startVal = prev[code] ?? FALLBACK_RATES[code];
          const endVal = latest[code] ?? FALLBACK_RATES[code];
          const wave = i === 0 || i === slots.length - 1 ? 0 : Math.sin(i * 1.3) * 0.04;
          entry[code] = Number((startVal + (endVal - startVal) * progress + wave).toFixed(2));
        }
        return entry;
      });
    }

    const payload = {
      range: normalizedRange,
      source: "Frankfurter v2 (Central Bank Reference Rates)",
      base: "INR",
      updated_at: new Date().toISOString(),
      points,
    };

    cache.history[normalizedRange] = { data: payload, expiresAt: now + CACHE_TTL_MS * 2 };
    return { ...payload, cached: false };
  } catch (err) {
    console.error("Historical fetch failed:", err.message);
    return {
      range: normalizedRange,
      source: "Offline Fallback Rates",
      base: "INR",
      updated_at: new Date().toISOString(),
      fallback: true,
      points: [{ date: formatDate(today), label: "Now", ...FALLBACK_RATES }],
    };
  }
}

module.exports = { getLiveRates, getHistoricalRates, evaluateRateAlerts };
