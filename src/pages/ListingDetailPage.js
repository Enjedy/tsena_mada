import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, MapPin, Eye, Star, Flag, CheckCircle2,
  ArrowLeft, Image, ShieldCheck, Send, Phone, Search
} from 'lucide-react';
import { listingService } from '../services/listingService';
import { dataService } from '../services/dataService';
import { moderationService } from '../services/moderationService';
import { CATEGORIES, SAFETY_MESSAGE, formatPrice, whatsappUrl, callUrl } from '../constants';
import ActionBar from '../components/ActionBar';

const reportReasons = [
  'Sary tsy marina',
  'Vidiny sandoka',
  'Entana tsy ara-dalàna',
  'Mpivarotra mamitaka',
  'Annonce miverimberina'
];

export default function ListingDetailPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [reported, setReported] = useState(false);
  const [reportReason, setReportReason] = useState(reportReasons[0]);
  const [reportDone, setReportDone] = useState(false);

  useEffect(() => {
    const found = listingService.getListingById(id);
    setPhotoIndex(0);
    if (found) {
      const updated = listingService.incrementView(id, String(id));
      const fresh = updated.find((l) => String(l.id) === String(id)) || found;
      const favorites = dataService.getFavorites(user?.id);
      setListing({
        ...fresh,
        isLiked: favorites.some((favId) => String(favId) === String(id))
      });
    } else {
      setListing(null);
    }
  }, [id, user?.id]);

  if (!listing) {
    return (
      <div className="empty-state">
        <div className="empty-icon"><Search size={32} /></div>
        <h3>Tsia annonce hita</h3>
        <button type="button" className="primary-btn" onClick={() => navigate('/')}>Miverina an-trano</button>
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : ['https://via.placeholder.com/800x600'];
  const category = CATEGORIES.find((c) => c.id === listing.category);

  function like() {
    if (!user) {
      navigate('/login');
      return;
    }
    const liked = dataService.toggleFavorite(user.id, id);
    const updated = listingService.updateListing(id, (l) => ({
      ...l,
      isLiked: liked,
      likes: Math.max(0, (l.likes || 0) + (liked ? 1 : -1))
    }));
    const next = updated.find((l) => String(l.id) === String(id));
    if (next) setListing(next);
  }

  function addComment(e) {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    const text = commentText.trim();
    if (!text) return;
    const comment = {
      id: `c-${Date.now()}`,
      author: user.name || 'Mpampiasa',
      avatar: user.avatar,
      text,
      time: 'Vao mangana'
    };
    const updated = listingService.updateListing(id, (l) => ({
      ...l,
      commentsData: [...(l.commentsData || []), comment]
    }));
    const next = updated.find((l) => String(l.id) === String(id));
    if (next) setListing(next);
    setCommentText('');
    dataService.pushNotification({
      userId: listing.seller?.id,
      type: 'comment',
      title: 'Fanehoan-kevitra vaovao',
      body: `${user.name} nanoratra tamin'ny annonce "${listing.title}".`,
      listingId: listing.id
    });
  }

  async function share() {
    const url = `${window.location.origin}/listing/${listing.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: listing.title, url });
      } catch (err) {
        // Nofoanana ny fizarana.
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        alert('Lien voakopia.');
      } catch (err) {
        alert(url);
      }
    }
  }

  function submitReport() {
    const result = dataService.reportListing(listing.id, user?.id || 'visiteur', reportReason);
    if (result.added) {
      const updatedList = listingService.addReport(listing.id);
      const updated = updatedList.find((l) => String(l.id) === String(listing.id));
      if (updated) {
        moderationService.applyReportSanction(updated);
        setListing((current) => ({ ...current, reports: updated.reports, status: updated.status }));
      }
      dataService.pushNotification({
        userId: 'admin',
        type: 'report',
        title: 'Annonce voatondro',
        body: `Annonce "${listing.title}" : ${reportReason}.`,
        listingId: listing.id
      });
    }
    setReportDone(true);
  }

  return (
    <div className="detail-page">
      <header className="detail-header">
        <button type="button" className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={22} /></button>
        <h1>Antsipirian'ny annonce</h1>
        <button type="button" className="icon-btn report-icon" onClick={() => { setReported(true); setReportDone(false); }} title="Mitaty">
          <Flag size={19} />
        </button>
      </header>

      <div className="desktop-layout detail-layout">
        <main className="desktop-main">
          <div className="carousel">
            <img src={images[photoIndex]} alt={`${listing.title} ${photoIndex + 1}`} loading="lazy" />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="carousel-arrow left"
                  onClick={() => setPhotoIndex((i) => (i - 1 + images.length) % images.length)}
                  aria-label="Sary teo aloha"
                ><ChevronLeft size={24} /></button>
                <button
                  type="button"
                  className="carousel-arrow right"
                  onClick={() => setPhotoIndex((i) => (i + 1) % images.length)}
                  aria-label="Sary manaraka"
                ><ChevronRight size={24} /></button>
                <div className="carousel-dots">
                  {images.map((_, i) => (
                    <button key={i} type="button" className={i === photoIndex ? 'active' : ''} onClick={() => setPhotoIndex(i)} />
                  ))}
                </div>
                <span className="carousel-counter"><Image size={13} /> {photoIndex + 1}/{images.length}</span>
              </>
            )}
            {listing.isPremium && <span className="badge-premium">Premium</span>}
          </div>

          <div className="detail-body">
            {listing.status && listing.status !== 'approved' && (
              <div className={`moderation-banner status-${listing.status}`}>
                <ShieldCheck size={16} /> {moderationService.statusLabel(listing.status)}
                {listing.status === 'quarantine' && ' — tsy hita amin\'ny filaharana raha tsy voamarina.'}
              </div>
            )}
            <div className="detail-title-row">
              <h2>{listing.title}</h2>
              <strong className="detail-price">{formatPrice(listing.price)}</strong>
            </div>
            <div className="detail-meta">
              <span><MapPin size={15} /> {listing.location}</span>
              <span>{category?.label}</span>
              <span><Eye size={15} /> {listing.views || 0} fijery</span>
              <span>{listing.time}</span>
            </div>

            <section className="detail-section">
              <h3>Famaritana</h3>
              <p>{listing.description}</p>
            </section>

            <div className="safety-box"><ShieldCheck size={16} /> {SAFETY_MESSAGE}</div>

            <ActionBar
              listing={listing}
              onLike={like}
              onComment={() => document.getElementById('comment-form')?.scrollIntoView({ behavior: 'smooth' })}
              onShare={share}
              onReport={() => { setReported(true); setReportDone(false); }}
            />

            <section className="comments-section">
              <h3>Fanehoan-kevitra ({listing.commentsData?.length || 0})</h3>
              {(listing.commentsData || []).map((c) => (
                <div key={c.id || c.author + c.time} className="comment-item">
                  <img src={c.avatar} alt="" loading="lazy" />
                  <div>
                    <strong>{c.author} <small>{c.time}</small></strong>
                    <p>{c.text}</p>
                  </div>
                </div>
              ))}
              {user ? (
                <form id="comment-form" className="comment-form" onSubmit={addComment}>
                  <img src={user.avatar} alt="" />
                  <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Manorata fanontaniana..." />
                  <button type="submit">Alefaso</button>
                </form>
              ) : (
                <button type="button" className="text-btn" onClick={() => navigate('/login')}>
                  Mila compte vao manoratra fanehoan-kevitra
                </button>
              )}
            </section>
          </div>
        </main>

        <aside className="desktop-right">
          <div className="sidebar-card seller-card-side">
            <h3>Mpivarotra</h3>
            <button type="button" className="seller-card vertical" onClick={() => navigate(`/seller/${listing.seller?.id}`)}>
              <img src={listing.seller?.avatar} alt="" loading="lazy" />
              <div>
                <strong>
                  {listing.seller?.name}{' '}
                  {listing.seller?.verified && <span className="verified-inline"><CheckCircle2 size={14} /> Voamarina</span>}
                </strong>
                <span className="seller-rating"><Star size={14} fill="currentColor" /> {listing.seller?.rating} ({listing.seller?.reviews} avis)</span>
                <small>{listing.seller?.location}</small>
              </div>
              <span className="seller-arrow">Jereo ny profil</span>
            </button>
            <div className="contact-buttons vertical">
              <a className="whatsapp-btn" href={whatsappUrl(listing.seller?.phone, listing.title)} target="_blank" rel="noopener noreferrer">
                <Send size={17} /> WhatsApp
              </a>
              <a className="call-btn" href={callUrl(listing.seller?.phone)}>
                <Phone size={16} /> Antso
              </a>
            </div>
          </div>
          <div className="sidebar-card safety-card">
            <ShieldCheck size={18} />
            <p>{SAFETY_MESSAGE}</p>
          </div>
        </aside>
      </div>

      {reported && (
        <div className="modal-backdrop" onClick={() => setReported(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {reportDone ? (
              <>
                <h3>Annonce voatondro</h3>
                <p>Misaotra. Hojeren'ny mpitantana ity annonce ity.</p>
                <button type="button" className="primary-btn" onClick={() => setReported(false)}>Heregita</button>
              </>
            ) : (
              <>
                <h3>Mitaty annonce</h3>
                <p>Safidio ny antony mahatonga ity annonce ity ho olana.</p>
                <select className="auth-input" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                  {reportReasons.map((reason) => <option key={reason} value={reason}>{reason}</option>)}
                </select>
                <div className="modal-actions">
                  <button type="button" className="secondary-btn" onClick={() => setReported(false)}>Afoana</button>
                  <button type="button" className="primary-btn" onClick={submitReport}>Alefaso</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
