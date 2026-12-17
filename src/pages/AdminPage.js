import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, X, EyeOff } from 'lucide-react';
import { listingService } from '../services/listingService';
import { dataService } from '../services/dataService';
import { moderationService } from '../services/moderationService';
import { CONFIG, PREMIUM_PLANS } from '../config';
import { categoryLabel, groupDigits, timeAgo } from '../constants';

/**
 * Tableau de bord admin (simulation locale).
 * ATTENTION : en production, ces actions doivent être protégées côté serveur (RLS Supabase).
 */
export default function AdminPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('queue');
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const all = listingService.getAllListings();
  const queue = all.filter((l) => ['pending', 'quarantine'].includes(l.status));
  const stats = dataService.getStats(all);
  const reports = dataService.getReports();
  const payments = dataService.getPayments();
  const requests = dataService.getRequests();
  const settings = dataService.getSettings();
  const titleOf = (id) => all.find((l) => String(l.id) === String(id))?.title || `#${id}`;

  const notify = (userId, title, body, listingId) =>
    dataService.pushNotification({ userId, type: 'review', title, body, listingId });

  const decide = (listing, status) => {
    listingService.setStatus(listing.id, status);
    notify(
      listing.seller?.id,
      status === 'approved' ? 'Annonce ekena' : 'Annonce tsy ekena',
      `"${listing.title}" : ${moderationService.statusLabel(status)}.`,
      listing.id
    );
    refresh();
  };

  const confirmPayment = (payment) => {
    dataService.confirmPayment(payment.id);
    if (payment.listingId) listingService.activatePremium(payment.listingId, payment.plan, CONFIG.premium.days);
    notify(payment.userId, 'Premium mandeha', 'Voamarina ny fandoavanao. Miakatra ny annonce-nao.', payment.listingId);
    refresh();
  };

  const resolveRequest = (request) => {
    if (request.category && request.userId) dataService.updateUser(request.userId, { mainCategory: request.category });
    dataService.resolveRequest(request.id);
    notify(request.userId, 'Fangatahana vita', request.category ? `Sokajy vaovao: ${categoryLabel(request.category)}.` : 'Voaray ny fangatahanao.');
    refresh();
  };

  const toggle = (key) => {
    dataService.saveSettings({ [key]: !settings[key] });
    refresh();
  };

  const tabs = [
    ['queue', `Miandry (${queue.length})`],
    ['reports', `Fitarainana (${reports.length})`],
    ['payments', `Fandoavana (${stats.payments})`],
    ['requests', `Fangatahana (${requests.filter((r) => r.status === 'pending').length})`],
    ['settings', 'Fandrindrana']
  ];

  return (
    <div className="admin-page">
      <header className="detail-header">
        <button type="button" className="icon-btn" onClick={() => navigate('/profile')} aria-label="Miverina"><ArrowLeft size={22} /></button>
        <h1>Tonton'ny mpitantana</h1>
        <span />
      </header>

      <div className="admin-stats">
        <div><strong>{stats.users}</strong><small>Mpampiasa</small></div>
        <div><strong>{stats.listings}</strong><small>Annonce</small></div>
        <div><strong>{stats.pending}</strong><small>Miandry</small></div>
        <div><strong>{groupDigits(stats.revenue)}</strong><small>Ar azo</small></div>
      </div>

      <div className="profile-tabs">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      <div className="tab-content">
        {tab === 'queue' && (queue.length ? (
          <div className="simple-list">
            {queue.map((l) => (
              <div key={l.id} className="simple-row">
                <div>
                  <strong>{l.title}</strong>
                  <span>{l.seller?.name} - {l.location} - {timeAgo(l.createdAt)}</span>
                  <span className={`status-chip status-${l.status}`}>{moderationService.statusLabel(l.status)}</span>
                </div>
                <div className="row-actions">
                  <button type="button" className="icon-btn ok" onClick={() => decide(l, 'approved')} aria-label="Ekeo"><Check size={18} /></button>
                  <button type="button" className="icon-btn" onClick={() => decide(l, 'hidden')} aria-label="Afeno"><EyeOff size={18} /></button>
                  <button type="button" className="icon-btn bad" onClick={() => decide(l, 'rejected')} aria-label="Lavina"><X size={18} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : <div className="empty-state"><h3>Tsy misy miandry</h3></div>)}

        {tab === 'reports' && (reports.length ? (
          <div className="simple-list">
            {reports.map((r) => (
              <div key={r.id} className="simple-row">
                <div><strong>{titleOf(r.listingId)}</strong><span>{r.reason} - {timeAgo(r.createdAt)}</span></div>
              </div>
            ))}
          </div>
        ) : <div className="empty-state"><h3>Tsy misy fitarainana</h3></div>)}

        {tab === 'payments' && (payments.length ? (
          <div className="simple-list">
            {payments.map((p) => (
              <div key={p.id} className="simple-row">
                <div>
                  <strong>{PREMIUM_PLANS.find((x) => x.id === p.plan)?.label || 'Premium'} - {groupDigits(p.amount)} Ar</strong>
                  <span>{p.method} - {titleOf(p.listingId)}</span>
                </div>
                {p.status === 'confirmed'
                  ? <span className="status-chip status-approved">Voamarina</span>
                  : <button type="button" className="primary-btn" onClick={() => confirmPayment(p)}>Hamarino</button>}
              </div>
            ))}
          </div>
        ) : <div className="empty-state"><h3>Tsy misy fandoavana</h3></div>)}

        {tab === 'requests' && (requests.length ? (
          <div className="simple-list">
            {requests.map((r) => (
              <div key={r.id} className="simple-row">
                <div><strong>{r.title}</strong><span>{r.body}</span></div>
                {r.status === 'done'
                  ? <span className="status-chip status-approved">Vita</span>
                  : <button type="button" className="primary-btn" onClick={() => resolveRequest(r)}>Ekeo</button>}
              </div>
            ))}
          </div>
        ) : <div className="empty-state"><h3>Tsy misy fangatahana</h3></div>)}

        {tab === 'settings' && (
          <div className="form-card">
            <label className="rules-check">
              <input type="checkbox" checked={settings.freePremiumFirstMonth} onChange={() => toggle('freePremiumFirstMonth')} />
              Premium maimaim-poana amin'ny volana voalohany
            </label>
            <label className="rules-check">
              <input type="checkbox" checked={settings.adsEnabled} onChange={() => toggle('adsEnabled')} />
              Aseho ny dokam-barotra
            </label>
            <button type="button" className="secondary-btn" onClick={() => { if (window.confirm('Hamafa ny angona demo rehetra?')) { dataService.resetDemo(); window.location.href = '/'; } }}>
              Averina ny demo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
