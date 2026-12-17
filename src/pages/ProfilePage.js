import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star, MapPin, CheckCircle2, LogOut, Heart, Plus, Send, Phone,
  ShieldCheck, Wallet, ClipboardList, Pencil, Lock
} from 'lucide-react';
import { listingService } from '../services/listingService';
import { dataService } from '../services/dataService';
import { CATEGORIES, CITIES, categoryLabel, compactPrice, SAFETY_MESSAGE, callUrl, whatsappUrl } from '../constants';
import ListingCard from '../components/ListingCard';
import { PREMIUM_PLANS } from '../config';

const statusLabels = {
  approved: 'Eo amin\'ny filaharana',
  pending: 'Miandry fanamarinana',
  quarantine: 'Mila fanitsiana',
  rejected: 'Voarara'
};

const paymentLabels = { confirmed: 'Voamarina', pending: 'Miandry' };

const when = (timestamp) =>
  timestamp ? new Date(timestamp).toLocaleDateString('mg-MG') : 'Vao mangana';

export default function ProfilePage({ user, onLogout, onUserUpdate }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('announces');
  const [editOpen, setEditOpen] = useState(false);
  const [location, setLocation] = useState(user?.location || 'Antananarivo');
  const [newCategory, setNewCategory] = useState(user?.mainCategory || '');
  const [requestSent, setRequestSent] = useState(false);

  const userId = user?.id;
  const myListings = useMemo(
    () => listingService.getAllListings().filter((l) => String(l.seller?.phone) === String(user?.phone)),
    [user?.phone]
  );
  const favoriteIds = useMemo(() => dataService.getFavorites(userId), [userId]);
  const favourites = useMemo(
    () => listingService.getListings().filter((l) => favoriteIds.some((id) => String(id) === String(l.id))),
    [favoriteIds]
  );
  const payments = useMemo(
    () => dataService.getPayments().filter((p) => String(p.userId) === String(userId)),
    [userId]
  );
  const requests = useMemo(
    () => dataService.getRequests().filter((r) => String(r.userId) === String(userId)),
    [userId]
  );
  const reviews = useMemo(() => dataService.getReviews(userId), [userId]);
  const sanctions = useMemo(
    () => dataService.getSanctions().filter((s) => String(s.userId) === String(userId) || String(s.phone) === String(user?.phone)),
    [userId, user?.phone]
  );

  function saveProfile(e) {
    e.preventDefault();
    onUserUpdate?.({ location });
    if (newCategory && newCategory !== user?.mainCategory) {
      dataService.createRequest({
        type: 'category',
        userId,
        title: 'Fiovana sokajy lehibe',
        body: `Mangataka sokajy ${categoryLabel(newCategory)}.`,
        previous: user?.mainCategory || ''
      });
      dataService.pushNotification({
        userId: 'admin',
        type: 'review',
        title: 'Fangatahana fiovana sokajy',
        body: `${user?.name} mangataka ${categoryLabel(newCategory)}.`
      });
      setRequestSent(true);
    }
    setEditOpen(false);
  }

  const tabs = [
    { key: 'announces', label: `Annonce (${myListings.length})` },
    { key: 'saved', label: `Tia (${favourites.length})` },
    { key: 'payments', label: `Fandoavana (${payments.length})` },
    { key: 'requests', label: `Fangatahana (${requests.length})` },
    { key: 'reviews', label: `Hevitra (${reviews.length})` }
  ];

  return (
    <div className="profile-page">
      <header className="page-header">
        <div>
          <h1>Ny profilko</h1>
          <span className="page-subtitle">Bestio ny annonce-nao sy ny zava-tianao</span>
        </div>
        <button type="button" className="icon-btn" onClick={onLogout} title="Mivoaka"><LogOut size={20} /></button>
      </header>

      <div className="desktop-layout profile-layout">
        <main className="desktop-main">
          <section className="profile-hero horizontal">
            <img src={user?.avatar} alt="" />
            <div className="seller-hero-info">
              <h2>{user?.name}</h2>
              <p className="seller-location"><MapPin size={14} /> {user?.location}</p>
              <p className="profile-phone">{user?.phone}</p>
              <div className="badge-row">
                {user?.verified && (
                  <span className="verified-badge"><CheckCircle2 size={14} /> Mpivarotra voamarina</span>
                )}
                {user?.mainCategory && (
                  <span className="category-badge">{categoryLabel(user.mainCategory)}</span>
                )}
                {user?.role === 'admin' && (
                  <span className="category-badge"><Lock size={13} /> Mpitantana</span>
                )}
              </div>
              <div className="seller-stats">
                <div><strong>{user?.rating || 5} <Star size={13} fill="currentColor" /></strong><small>{user?.followers || 0} mpanaraka</small></div>
                <div><strong>{myListings.length}</strong><small>Annonce</small></div>
                <div><strong>{favourites.length}</strong><small>Tia</small></div>
              </div>
              {sanctions.length > 0 && (
                <p className="sanction-note">
                  Fampitandremana voaray: {sanctions[0].reason || 'Mila manaraka fitsipika.'}
                </p>
              )}
            </div>
          </section>

          <div className="profile-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={activeTab === tab.key ? 'active' : ''}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.key === 'saved' && <Heart size={15} />}
                {tab.key === 'payments' && <Wallet size={15} />}
                {tab.key === 'requests' && <ClipboardList size={15} />}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="tab-content">
            {activeTab === 'announces' && (
              myListings.length ? (
                <div className="results-list">
                  {myListings.map((l) => (
                    <ListingCard key={l.id} listing={l} onClick={() => navigate(`/listing/${l.id}`)}>
                      <div className="result-bottom">
                        <span className={`status-chip status-${l.status || 'approved'}`}>
                          {statusLabels[l.status] || statusLabels.approved}
                        </span>
                        <span>{l.views || 0} fijery</span>
                      </div>
                    </ListingCard>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><Plus size={32} /></div>
                  <h3>Tsy misy annonce mbola</h3>
                  <button type="button" className="primary-btn" onClick={() => navigate('/create')}>
                    <Plus size={16} /> Mamoaka annonce
                  </button>
                </div>
              )
            )}

            {activeTab === 'saved' && (
              favourites.length ? (
                <div className="results-list">
                  {favourites.map((l) => (
                    <ListingCard key={l.id} listing={l} onClick={() => navigate(`/listing/${l.id}`)}>
                      <div className="result-bottom"><span>{compactPrice(l.price)}</span></div>
                    </ListingCard>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><Heart size={32} /></div>
                  <h3>Tsy misy tia mbola</h3>
                  <p>Tsindrio "Tiako" eo amin'ny annonce vao voatahiry eto.</p>
                </div>
              )
            )}

            {activeTab === 'payments' && (
              payments.length ? (
                <div className="simple-list">
                  {payments.map((p) => (
                    <div key={p.id} className="simple-row">
                      <div>
                        <strong>{PREMIUM_PLANS.find((plan) => plan.id === p.plan)?.label || p.plan || 'Premium'}</strong>
                        <span>{p.method} - {when(p.createdAt)}</span>
                      </div>
                      <div className="simple-row-end">
                        <strong>{Number(p.amount || 0).toLocaleString('mg-MG').replace(/,/g, ' ')} Ar</strong>
                        <span className={`status-chip ${p.status === 'confirmed' ? 'status-approved' : 'status-pending'}`}>
                          {paymentLabels[p.status] || paymentLabels.pending}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><Wallet size={32} /></div>
                  <h3>Tsy misy fandoavana mbola</h3>
                  <button type="button" className="primary-btn" onClick={() => navigate('/create')}>Mamoaka annonce</button>
                </div>
              )
            )}

            {activeTab === 'requests' && (
              requests.length ? (
                <div className="simple-list">
                  {requests.map((r) => (
                    <div key={r.id} className="simple-row">
                      <div>
                        <strong>{r.title}</strong>
                        <span>{r.body}</span>
                      </div>
                      <span className={`status-chip ${r.status === 'done' ? 'status-approved' : 'status-pending'}`}>
                        {r.status === 'done' ? 'Vita' : 'Miandry'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><ClipboardList size={32} /></div>
                  <h3>Tsy misy fangatahana mbola</h3>
                </div>
              )
            )}

            {activeTab === 'reviews' && (
              reviews.length ? (
                <div className="reviews-list">
                  {reviews.map((r) => (
                    <div key={r.id} className="review-card">
                      <div className="review-head">
                        <strong>{r.author}</strong>
                        <span className="stars">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star key={n} size={14} fill={n <= r.rating ? 'currentColor' : 'none'} />
                          ))}
                        </span>
                        <small>{r.time}</small>
                      </div>
                      <p>{r.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><Star size={32} /></div>
                  <h3>Tsy misy hevitra mbola</h3>
                </div>
              )
            )}
          </div>
        </main>

        <aside className="desktop-right">
          <div className="sidebar-card">
            <h3>Fifandraisana</h3>
            <div className="contact-buttons vertical">
              <a className="whatsapp-btn" href={whatsappUrl(user?.phone, 'profil')} target="_blank" rel="noopener noreferrer">
                <Send size={17} /> WhatsApp
              </a>
              <a className="call-btn" href={callUrl(user?.phone)}><Phone size={16} /> Antso</a>
            </div>
            <button type="button" className="secondary-btn full edit-profile-btn" onClick={() => { setLocation(user?.location || 'Antananarivo'); setNewCategory(user?.mainCategory || ''); setEditOpen(true); }}>
              <Pencil size={16} /> Hanova ny profil
            </button>
            {user?.role === 'admin' && (
              <button type="button" className="secondary-btn full edit-profile-btn" onClick={() => navigate('/admin')}>
                <Lock size={16} /> Tonton'ny mpitantana
              </button>
            )}
            <button type="button" className="logout-btn full" onClick={onLogout}>Mivoaka</button>
          </div>
          <div className="sidebar-card safety-card">
            <ShieldCheck size={18} />
            <p>{SAFETY_MESSAGE}</p>
          </div>
        </aside>
      </div>

      {editOpen && (
        <div className="modal-backdrop" onClick={() => setEditOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Hanova ny profil</h3>
            <p className="form-hint">Anaranao: {user?.name}. Voafaritra ho azy izy io.</p>
            <form onSubmit={saveProfile} className="edit-profile-form">
              <label className="field">
                <span>Tanàna</span>
                <select value={location} onChange={(e) => setLocation(e.target.value)}>
                  {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Sokajy lehibe</span>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                  <option value="">Mbola tsy voafidy</option>
                  {CATEGORIES.map((cat) => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
                </select>
              </label>
              <p className="form-hint">
                Tsy miova mivantana ny sokajy lehibe. Halefa amin'ny mpitantana ny fangatahana.
              </p>
              {requestSent && <p className="form-hint">Efa nalefa ny fangatahanao.</p>}
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setEditOpen(false)}>Afoana</button>
                <button type="submit" className="primary-btn">Tehirizo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
