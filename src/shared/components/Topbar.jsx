import { Search, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Topbar() {
  const { currentUser, unreadCount, searchQuery, setSearchQuery } = useApp();

  const initials = currentUser.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="search-box">
        <Search size={16} color="#64748b" />
        <input
          type="text"
          placeholder="Search currencies, enquiries..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="topbar-right">
        <Link to="/notifications" className="icon-btn" title="Notifications">
          <Bell size={18} />
          {unreadCount > 0 && <span className="icon-dot" />}
        </Link>

        <Link to="/profile" className="user-pill">
          <div className="avatar">{initials}</div>
          <div className="user-meta">
            <span className="user-name">{currentUser.full_name}</span>
            <span className="user-role-tag">{currentUser.role}</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
