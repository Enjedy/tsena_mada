import { useMemo, useState } from 'react';
import { Bell, Heart, MessageCircle, Send, Tag, CheckCheck, Flag, Wallet, ShieldCheck } from 'lucide-react';
import { dataService } from '../services/dataService';

const icons = {
  comment: MessageCircle,
  whatsapp: Send,
  report: Flag,
  payment: Wallet,
  review: ShieldCheck,
  published: Tag,
  like: Heart,
  new_listing: Tag
};

export default function NotificationsPage({ user }) {
  const [notifications, setNotifications] = useState(() => dataService.getNotifications(user?.id));
  const [filter, setFilter] = useState('all');

  const unread = useMemo(() => notifications.filter((n) => n.unread).length, [notifications]);
  const visible = filter === 'unread' ? notifications.filter((n) => n.unread) : notifications;

  function refresh() {
    setNotifications(dataService.getNotifications(user?.id));
  }

  function markAllRead() {
    dataService.markAllRead(user?.id);
    refresh();
  }

  function markRead(id) {
    dataService.markNotificationRead(id);
    refresh();
  }

  return (
    <div className="notifications-page">
      <header className="page-header">
        <div>
          <h1>Fampahafantarana</h1>
          {unread > 0 && <span className="unread-count">{unread} vaovao</span>}
        </div>
        <button type="button" className="icon-btn" onClick={markAllRead} title="Marika ho novakiana rehetra">
          <CheckCheck size={20} />
        </button>
      </header>

      <div className="desktop-layout">
        <aside className="desktop-sidebar">
          <div className="sidebar-card">
            <h3>Sivana</h3>
            <button
              type="button"
              className={`sidebar-link ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              <Bell size={17} /> Fampahafantarana rehetra
            </button>
            <button
              type="button"
              className={`sidebar-link ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              <Bell size={17} /> Tsy novakiana ({unread})
            </button>
          </div>
        </aside>

        <main className="desktop-main">
          {visible.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Bell size={32} /></div>
              <h3>Tsy misy fampahafantarana</h3>
              <p>Ho hita eto ny vaovao momba ny annonce-nao.</p>
            </div>
          ) : (
            <div className="notification-list">
              {visible.map((n) => {
                const Icon = icons[n.type] || Bell;
                return (
                  <button
                    key={n.id}
                    type="button"
                    className={`notification-item ${n.unread ? 'unread' : ''}`}
                    onClick={() => markRead(n.id)}
                  >
                    <span className={`notification-icon type-${n.type}`}><Icon size={19} /></span>
                    <span className="notification-content">
                      <strong>{n.title}</strong>
                      <span>{n.body}</span>
                      <small>{n.time}</small>
                    </span>
                    {n.unread && <span className="unread-dot" />}
                  </button>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
