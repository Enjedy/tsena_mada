import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, Bell, User, Plus } from 'lucide-react';
import { dataService } from '../services/dataService';

const TABS = [
  { path: '/', label: 'An-trano', icon: Home },
  { path: '/search', label: 'Fikarohana', icon: Search },
  { path: '/notifications', label: 'Fampahafantarana', icon: Bell },
  { path: '/profile', label: 'Profil', icon: User }
];

/** Barre du haut façon Facebook : logo + recherche | onglets | créer + avatar. */
export default function TopBar({ user }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const unread = user ? dataService.getNotifications(user.id).filter((n) => n.unread).length : 0;
  const isActive = (path) => (path === '/' ? pathname === '/' || pathname.startsWith('/listing') : pathname.startsWith(path));

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="topbar-logo" onClick={() => navigate('/')} aria-label="TSENA MADA">
          <img src="/logo_officiel.png" alt="" />
        </button>
        <button type="button" className="topbar-search" onClick={() => navigate('/search')} aria-label="Fikarohana">
          <Search size={18} /><span>Mitady ao amin'ny TSENA MADA</span>
        </button>
      </div>

      <nav className="topbar-tabs" aria-label="Fidirana lehibe">
        {TABS.map(({ path, label, icon: Icon }) => (
          <button
            key={path}
            type="button"
            className={`topbar-tab ${isActive(path) ? 'active' : ''}`}
            onClick={() => navigate(path)}
            aria-label={label}
            title={label}
          >
            <span className="tab-icon">
              <Icon size={24} />
              {path === '/notifications' && unread > 0 && <span className="nav-badge">{unread}</span>}
            </span>
          </button>
        ))}
      </nav>

      <div className="topbar-right">
        <button type="button" className="circle-btn" onClick={() => navigate('/create')} aria-label="Mamoaka annonce" title="Mamoaka annonce">
          <Plus size={22} />
        </button>
        {user ? (
          <button type="button" className="topbar-avatar" onClick={() => navigate('/profile')} aria-label="Profil">
            <img src={user.avatar} alt="" />
          </button>
        ) : (
          <button type="button" className="primary-btn topbar-login" onClick={() => navigate('/login')}>Hiditra</button>
        )}
      </div>
    </header>
  );
}
