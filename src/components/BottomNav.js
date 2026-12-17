import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, Plus, Bell, User } from 'lucide-react';
import { dataService } from '../services/dataService';

const navItems = [
  { key: 'home', label: 'An-trano', icon: Home, path: '/' },
  { key: 'search', label: 'Fikarohana', icon: Search, path: '/search' },
  { key: 'create', label: 'Mamoaka', icon: Plus, path: '/create', isPublish: true },
  { key: 'notifications', label: 'Fampahafantarana', icon: Bell, path: '/notifications' },
  { key: 'profile', label: 'Profil', icon: User, path: '/profile' }
];

export default function BottomNav({ user }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const unread = user ? dataService.getNotifications(user.id).filter((n) => n.unread).length : 0;

  const activeKey =
    pathname.startsWith('/listing') ? 'home' :
    pathname.startsWith('/seller') ? 'profile' :
    navItems.find((item) => item.path === pathname)?.key || 'home';

  return (
    <nav className="bottom-nav" aria-label="Fidirana lehibe">
      {navItems.map((item) => {
        const Icon = item.icon;
        if (item.isPublish) {
          return (
            <button
              key={item.key}
              type="button"
              className="nav-publish"
              onClick={() => navigate(item.path)}
              aria-label="Mamoaka annonce"
            >
              <span className="publish-btn"><Icon size={26} /></span>
            </button>
          );
        }
        const isActive = activeKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon-wrap">
              <Icon size={23} />
              {item.key === 'notifications' && unread > 0 && <span className="nav-badge">{unread}</span>}
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
