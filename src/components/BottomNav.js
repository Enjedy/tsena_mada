
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Plus,
  Bell,
  User
} from 'lucide-react';

import { dataService } from '../services/dataService';

const navItems = [
  {
    key: 'home',
    label: 'Fandraisana',
    icon: Home,
    path: '/'
  },
  {
    key: 'search',
    label: 'Fikarohana',
    icon: Search,
    path: '/search'
  },
  {
    key: 'create',
    label: 'Mamoaka',
    icon: Plus,
    path: '/create',
    isPublish: true
  },
  {
    key: 'notifications',
    label: 'Fampahafantarana',
    icon: Bell,
    path: '/notifications'
  },
  {
    key: 'profile',
    label: 'Profil',
    icon: User,
    path: '/profile'
  }
];

export default function BottomNav({ user }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Isaina ny notifications mbola tsy novakiana
  const unread = user
    ? dataService.getNotifications(user.id).filter(
        (notification) => notification.unread
      ).length
    : 0;

  // Fantarina ny menu active
  const activeKey = pathname.startsWith('/listing')
    ? 'home'
    : pathname.startsWith('/seller')
      ? 'profile'
      : navItems.find((item) => item.path === pathname)?.key || 'home';

  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeKey === item.key;

        // Bouton central: publier une annonce
        if (item.isPublish) {
          return (
            <button
              key={item.key}
              type="button"
              className="nav-publish"
              onClick={() => navigate(item.path)}
              aria-label="Mamoaka annonce"
            >
              <span className="publish-btn">
                <Icon size={26} strokeWidth={2.5} />
              </span>
            </button>
          );
        }

        return (
          <button
            key={item.key}
            type="button"
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="nav-icon-wrap">
              <Icon size={23} strokeWidth={isActive ? 2.5 : 2} />

              {item.key === 'notifications' && unread > 0 && (
                <span className="nav-badge">
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </span>

            <span className="nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
 