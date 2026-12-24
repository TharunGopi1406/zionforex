import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Star, ArrowLeftRight, Info } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function CurrenciesPage() {
  const { currencies, liveMeta, watchlist, toggleWatchlist, searchQuery } = useApp();
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'gainers' | 'losers'
  const [selectedCode, setSelectedCode] = useState('USD');

  const q = searchQuery.trim().toLowerCase();
  const filtered = currencies.filter((c) => {
    const matchesSearch =
      !q ||
      c.currency_code.toLowerCase().includes(q) ||
      c.currency_name.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (filterMode === 'gainers') return c.change_percent >= 0;
    if (filterMode === 'losers') return c.change_percent < 0;
    return true;
  });

  const detail =
    currencies.find((c) => c.currency_code === selectedCode) || filtered[0] || currencies[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <TrendingUp size={20} color="#2563eb" /> Currency Search & Live Rates (vs INR)
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Reference INR rates for enquiry estimation. Click any currency row to inspect Open,
              Close, High, and Low values.
            </p>
          </div>

          <div className="tf-pills">
            {[
              { id: 'all', label: 'All Currencies' },
              { id: 'gainers', label: 'Gainers' },
              { id: 'losers', label: 'Decliners' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={'tf-pill ' + (filterMode === tab.id ? 'active' : '')}
                onClick={() => setFilterMode(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Watch</th>
                <th>Currency</th>
                <th>Rate (INR)</th>
                <th>24h Change</th>
                <th>Day High</th>
                <th>Day Low</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const isUp = c.change_percent >= 0;
                const isWatched = watchlist.includes(c.currency_code);
                const isSelected = detail && detail.currency_code === c.currency_code;

                return (
                  <tr
                    key={c._id}
                    onClick={() => setSelectedCode(c.currency_code)}
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? '#eff6ff' : undefined,
                    }}
                  >
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => toggleWatchlist(c.currency_code)}
                        style={{ background: 'transparent' }}
                        title="Toggle Watchlist"
                      >
                        <Star
                          size={16}
                          color={isWatched ? '#f59e0b' : '#94a3b8'}
                          fill={isWatched ? '#f59e0b' : 'none'}
                        />
                      </button>
                    </td>
                    <td>
                      <strong>
                        {c.flag} {c.currency_code}
                      </strong>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{c.currency_name}</div>
                    </td>
                    <td>
                      <strong>₹{c.current_rate.toFixed(2)}</strong>
                    </td>
                    <td>
                      <span className={'rate-change ' + (isUp ? 'up' : 'down')} style={{ margin: 0 }}>
                        {isUp ? '▲' : '▼'} {isUp ? '+' : ''}
                        {c.change_percent}%
                      </span>
                    </td>
                    <td>₹{c.high.toFixed(2)}</td>
                    <td>₹{c.low.toFixed(2)}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <Link
                        to={'/exchange?from=' + c.currency_code}
                        className="btn-outline"
                        style={{ display: 'inline-flex', width: 'auto', gap: 5 }}
                      >
                        <ArrowLeftRight size={13} /> Enquire
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                    No currencies match your current search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {detail && (
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Info size={18} color="#2563eb" /> {detail.flag} {detail.currency_name} (
              {detail.currency_code}/INR) Breakdown
            </h2>
            <span className="status-pill status-pending">{detail.source}</span>
          </div>

          <div className="kpi-grid">
            <div className="rate-card">
              <span className="field-label">Current Reference Rate</span>
              <div className="rate-value">₹{detail.current_rate.toFixed(2)}</div>
              <span className="rate-hl">Symbol: {detail.symbol}</span>
            </div>
            <div className="rate-card">
              <span className="field-label">Open / Previous Close</span>
              <div className="rate-value">
                ₹{detail.open.toFixed(2)} / ₹{detail.close.toFixed(2)}
              </div>
              <span className="rate-hl">
                Change: {detail.change_percent >= 0 ? '+' : ''}
                {detail.change_percent}%
              </span>
            </div>
            <div className="rate-card">
              <span className="field-label">Intraday Range</span>
              <div className="rate-value">
                ₹{detail.low.toFixed(2)} – ₹{detail.high.toFixed(2)}
              </div>
              <span className="rate-hl">Indicative rate for enquiry only</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
