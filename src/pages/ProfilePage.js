import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { listingService } from '../services/listingService';
import { authService } from '../services/authService';
import { CITIES, compactPrice, SAFETY_MESSAGE } from '../constants';
import ListingCard from '../components/ListingCard';

export default function ProfilePage({ user, onLogout, onUserUpdate }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('announces');
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || user?.location || 'Antananarivo' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [myListings, setMyListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(true);

  useEffect(() => {
    setForm({ name: user?.name || '', phone: user?.phone || '', city: user?.city || user?.location || 'Antananarivo' });
  }, [user]);

  const userId = user?.id;

  const loadMine = useCallback(async () => {
    if (!userId) return;
    setLoadingListings(true);
    try {
      const data = await listingService.getMyListings(userId);
      setMyListings(data);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoadingListings(false);
    }
  }, [userId]);

  useEffect(() => {
    loadMine();
  }, [loadMine]);

  async function saveProfile(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError('Ampidiro ny anarana.'); return; }
    setSaving(true);
    setError('');
    try {
      const updated = await authService.updateProfile(user.id, { name: form.name.trim(), phone: form.phone.trim(), city: form.city });
      onUserUpdate?.({ ...user, name: updated.name, phone: updated.phone, city: updated.city, location: updated.city, avatar: updated.avatar });
      setActiveTab('announces');
    } catch (err) {
      setError(err.message || 'Tsy afaka nitahiry.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const ok = window.confirm('Hamafa ity annonce ity?');
    if (!ok) return;
    try {
      await listingService.deleteListing(id, user.id);
      setMyListings((cur) => cur.filter((l) => l.id !== id));
    } catch (err) {
      alert(err.message || 'Nisy olana.');
    }
  }

  return (
    <div className="profile-page">
      <header className="page-header">
        <div>
          <h1>Ny profil-ko</h1>
          <span className="page-subtitle">Mitantana ny kaonty sy ny annonce-nao</span>
        </div>
        <button type="button" className="icon-btn" onClick={onLogout} title="Hivoaka"><LogOut size={20} /></button>
      </header>

      <div className="desktop-layout profile-layout">
        <main className="desktop-main">
          <section className="profile-hero horizontal">
            <img src={user?.avatar} alt="" />
            <div className="seller-hero-info">
              <h2>{user?.name}</h2>
              <p className="seller-location"><MapPin size={14} /> {user?.city || user?.location}</p>
              <p className="profile-phone">{user?.phone || '—'} {user?.email ? `· ${user.email}` : ''}</p>
              <div className="seller-stats">
                <div><strong>{myListings.length}</strong><small>Annonce</small></div>
              </div>
            </div>
          </section>

          <div className="profile-tabs">
            <button type="button" className={activeTab === 'announces' ? 'active' : ''} onClick={() => setActiveTab('announces')}>Annonce-ko ({myListings.length})</button>
            <button type="button" className={activeTab === 'settings' ? 'active' : ''} onClick={() => setActiveTab('settings')}>Profil</button>
          </div>

          <div className="tab-content">
            {activeTab === 'announces' && (
              loadingListings ? <div className="empty-state"><p>Miandry...</p></div> : myListings.length ? (
                <div className="results-list">
                  {myListings.map((l) => (
                    <ListingCard key={l.id} listing={l} onClick={() => navigate(`/listing/${l.id}`)}>
                      <div className="result-bottom" style={{ gap: 8 }}>
                        <span>{compactPrice(l.price)}</span>
                        <span style={{ display: 'inline-flex', gap: 8 }}>
                          <button type="button" className="text-btn" onClick={(e) => { e.stopPropagation(); navigate(`/edit/${l.id}`); }}><Pencil size={14} /> Hanova</button>
                          <button type="button" className="text-btn" style={{ color: 'var(--bad)' }} onClick={(e) => { e.stopPropagation(); handleDelete(l.id); }}><Trash2 size={14} /> Hamafa</button>
                        </span>
                      </div>
                    </ListingCard>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><Plus size={32} /></div>
                  <h3>Tsy misy annonce mbola</h3>
                  <button type="button" className="primary-btn" onClick={() => navigate('/create')}><Plus size={16} /> Mamoaka annonce</button>
                </div>
              )
            )}

            {activeTab === 'settings' && (
              <div className="form-card">
                <h3>Hanova ny profil</h3>
                <form onSubmit={saveProfile} className="edit-profile-form">
                  <label className="field"><span>Anarana</span>
                    <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                  </label>
                  <label className="field"><span>Finday</span>
                    <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
                  </label>
                  <label className="field"><span>Tanàna</span>
                    <select value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}>
                      {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </label>
                  {error && <p className="field-error">{error}</p>}
                  <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
                    <button type="submit" className="primary-btn" disabled={saving}>{saving ? 'Mitahiry...' : 'Tehirizo'}</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </main>

        <aside className="desktop-right">
          <div className="sidebar-card">
            <h3>Kaonty</h3>
            <p className="side-hint">{user?.email}</p>
            <button type="button" className="secondary-btn full" onClick={() => navigate('/create')}><Plus size={16} /> Mamoaka annonce</button>
            <button type="button" className="logout-btn full" onClick={onLogout}><LogOut size={16} /> Hivoaka</button>
          </div>
          <div className="sidebar-card safety-card"><ShieldCheck size={18} /><p>{SAFETY_MESSAGE}</p></div>
        </aside>
      </div>
    </div>
  );
}