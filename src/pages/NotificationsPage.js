import { Bell } from 'lucide-react';

export default function NotificationsPage() {
  return (
    <div className="notifications-page">
      <header className="page-header">
        <div>
          <h1>Fampahafantarana</h1>
          <span className="page-subtitle">Ho avy tsy ho ela</span>
        </div>
      </header>
      <div className="desktop-layout">
        <main className="desktop-main">
          <div className="empty-state">
            <div className="empty-icon"><Bell size={32} /></div>
            <h3>Tsy misy fampahafantarana</h3>
            <p>Hampidirina amin'ny version manaraka ity fiasa ity.</p>
          </div>
        </main>
      </div>
    </div>
  );
}
