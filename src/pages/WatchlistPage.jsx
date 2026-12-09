import { Link } from 'react-router-dom';
import { Star, Trash2, ArrowLeftRight } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function WatchlistPage() {
  const { currencies, watchlist, toggleWatchlist, searchQuery } = useApp();

  const q = searchQuery.trim().toLowerCase();
  const watchedCurrencies = currencies.filter(
    (c) =>
      watchlist.includes(c.currency_code) &&
      (!q ||
        c.currency_code.toLowerCase().includes(q) ||
        c.currency_name.toLowerCase().includes(q))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <Star size={20} color="#f59e0b" fill="#f59e0b" /> My Watchlist
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Track your saved INR currency pairs and jump straight into an exchange enquiry.
            </p>
          </div>
          <Link to="/currencies" className="btn-primary">
            + Browse Currencies
          </Link>
        </div>

        {watchedCurrencies.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px' }}>
            <p style={{ color: '#64748b', marginBottom: 14 }}>
              Your watchlist is currently empty. Add currencies from Currency Monitoring.
            </p>
            <Link to="/currencies" className="btn-primary">
              Explore Currencies →
            </Link>
          </div>
        ) : (
          <div className="rates-grid">
            {watchedCurrencies.map((c) => {
              const isUp = c.change_percent >= 0;
              return (
                <div key={c._id} className="rate-card">
                  <div className="rate-top">
                    <span className="rate-code">
                      <span>{c.flag}</span> {c.currency_code}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(c.currency_code)}
                      style={{ background: 'transparent', color: '#dc2626' }}
                      title="Remove from Watchlist"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="rate-value">₹{c.current_rate.toFixed(2)}</div>
                  <div className={'rate-change ' + (isUp ? 'up' : 'down')}>
                    {isUp ? '▲' : '▼'} {isUp ? '+' : ''}
                    {c.change_percent}%
                  </div>
                  <div className="rate-hl" style={{ marginBottom: 12 }}>
                    H: ₹{c.high.toFixed(2)} &nbsp; L: ₹{c.low.toFixed(2)}
                  </div>
                  <Link
                    to={'/exchange?from=' + c.currency_code}
                    className="btn-primary"
                    style={{ width: '100%', padding: '8px 10px', fontSize: 12 }}
                  >
                    <ArrowLeftRight size={14} /> Start Enquiry
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
