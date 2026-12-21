import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MapPin, ArrowLeft, Image, ShieldCheck, Send, Phone, Search, Pencil, Trash2 } from 'lucide-react';
import { listingService } from '../services/listingService';
import { CATEGORIES, SAFETY_MESSAGE, formatPrice, whatsappUrl, callUrl, timeAgo, categoryLabel } from '../constants';

export default function ListingDetailPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    listingService.getListingById(id)
      .then((data) => { if (mounted) { setListing(data); setError(''); setPhotoIndex(0); } })
      .catch((err) => { if (mounted) setError(err.message || 'Tsy afaka naka annonce.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  async function handleDelete() {
    if (!listing || !user) return;
    const ok = window.confirm('Tena te hamafa ity annonce ity ve ianao?');
    if (!ok) return;
    setDeleting(true);
    try {
      await listingService.deleteListing(listing.id, user.id);
      navigate('/profile');
    } catch (err) {
      alert(err.message || 'Nisy olana rehefa namafa.');
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="empty-state"><p>Miandry...</p></div>;
  if (error) return <div className="empty-state"><p className="auth-error">{error}</p><button type="button" className="primary-btn" onClick={() => navigate('/')}>Hiverina</button></div>;
  if (!listing) {
    return (
      <div className="empty-state">
        <div className="empty-icon"><Search size={32} /></div>
        <h3>Tsy hita ny annonce</h3>
        <button type="button" className="primary-btn" onClick={() => navigate('/')}>Hiverina an-trano</button>
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : ['https://via.placeholder.com/800x600?text=TSENA+MADA'];
  const category = CATEGORIES.find((c) => c.id === listing.category);
  const isOwner = user && listing.userId === user.id;
  const contactPhone = listing.phone || listing.seller?.phone;

  return (
    <div className="detail-page listing-detail-page">
      <header className="detail-header">
        <button type="button" className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={22} /></button>
        <h1>Antsipirian'ny annonce</h1>
        <span />
      </header>

      <div className="desktop-layout detail-layout">
        <main className="desktop-main">
          <div className="carousel">
            <img src={images[photoIndex]} alt={`${listing.title} ${photoIndex + 1}`} loading="lazy" />
            {images.length > 1 && (
              <>
                <button type="button" className="carousel-arrow left" onClick={() => setPhotoIndex((i) => (i - 1 + images.length) % images.length)} aria-label="Sary teo aloha"><ChevronLeft size={24} /></button>
                <button type="button" className="carousel-arrow right" onClick={() => setPhotoIndex((i) => (i + 1) % images.length)} aria-label="Sary manaraka"><ChevronRight size={24} /></button>
                <div className="carousel-dots">
                  {images.map((_, i) => (
                    <button key={i} type="button" className={i === photoIndex ? 'active' : ''} onClick={() => setPhotoIndex(i)} />
                  ))}
                </div>
                <span className="carousel-counter"><Image size={13} /> {photoIndex + 1}/{images.length}</span>
              </>
            )}
          </div>

          <div className="detail-body">
            <div className="detail-title-row">
              <h2>{listing.title}</h2>
              <strong className="detail-price">{formatPrice(listing.price)}</strong>
            </div>
            <div className="detail-meta">
              <span><MapPin size={15} /> {listing.location || 'Madagasikara'}</span>
              <span>{category?.label || categoryLabel(listing.category)}</span>
              <span>{timeAgo(listing.createdAt)}</span>
            </div>

            <section className="detail-section">
              <h3>Famaritana</h3>
              <p style={{ whiteSpace: 'pre-line' }}>{listing.description}</p>
            </section>

            {isOwner && (
              <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
                <button type="button" className="secondary-btn" onClick={() => navigate(`/edit/${listing.id}`)}><Pencil size={16} /> Hanova</button>
                <button type="button" className="logout-btn" onClick={handleDelete} disabled={deleting}><Trash2 size={16} /> {deleting ? 'Mamafa...' : 'Hamafa'}</button>
              </div>
            )}

            <div className="safety-box"><ShieldCheck size={16} /> {SAFETY_MESSAGE}</div>
          </div>
        </main>

        <aside className="desktop-right">
          <div className="sidebar-card seller-card-side">
            <h3>Mpivarotra</h3>
            <button type="button" className="seller-card vertical" onClick={() => navigate(`/seller/${listing.seller?.id}`)}>
              <img src={listing.seller?.avatar} alt="" loading="lazy" />
              <div>
                <strong>{listing.seller?.name}</strong>
                <small>{listing.seller?.location || listing.location}</small>
                {contactPhone && <small>{contactPhone}</small>}
              </div>
              <span className="seller-arrow">Hijery ny profil</span>
            </button>
            <div className="contact-buttons vertical">
              <a className="whatsapp-btn" href={whatsappUrl(contactPhone, listing.title)} target="_blank" rel="noopener noreferrer">
                <Send size={17} /> WhatsApp
              </a>
              <a className="call-btn" href={callUrl(contactPhone)}>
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
    </div>
  );
}
