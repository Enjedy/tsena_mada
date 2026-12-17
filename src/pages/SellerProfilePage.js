import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Star, MapPin, CheckCircle2, Send, Phone, ShieldCheck } from 'lucide-react';
import { listingService } from '../services/listingService';
import { dataService } from '../services/dataService';
import { SAFETY_MESSAGE, callUrl, compactPrice, whatsappUrl } from '../constants';
import ListingCard from '../components/ListingCard';

export default function SellerProfilePage({ user }) {
  const { sellerId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('listings');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const seller = listingService.getSeller(sellerId);
  const listings = useMemo(
    () => listingService.getListings().filter((l) => l.seller?.id === sellerId),
    [sellerId]
  );
  const reviews = useMemo(() => dataService.getReviews(sellerId), [sellerId]);
  const rating = reviews.length
    ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
    : seller?.rating;

  function addReview(e) {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    const text = reviewText.trim();
    if (!text) return;
    dataService.addReview({
      sellerId,
      sellerName: seller.name,
      author: user.name,
      text,
      rating: Number(reviewRating),
      time: 'Vao mangana'
    });
    dataService.pushNotification({
      userId: seller.id,
      type: 'review',
      title: 'Hevitra vaovao',
      body: `${user.name} nanome hevitra ${reviewRating}/5.`
    });
    setReviewText('');
  }

  if (!seller) {
    return (
      <div className="empty-state">
        <h3>Tsy hita ny mpivarotra</h3>
        <button type="button" className="primary-btn" onClick={() => navigate('/')}>Miverina an-trano</button>
      </div>
    );
  }

  return (
    <div className="seller-page">
      <header className="detail-header">
        <button type="button" className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={22} /></button>
        <h1>Profilin'ny mpivarotra</h1>
        <span />
      </header>

      <div className="desktop-layout profile-layout">
        <main className="desktop-main">
          <section className="seller-hero horizontal">
            <img src={seller.avatar} alt="" />
            <div className="seller-hero-info">
              <h2>{seller.name}</h2>
              <p className="seller-location"><MapPin size={15} /> {seller.location}</p>
              {seller.verified && (
                <span className="verified-badge"><CheckCircle2 size={15} /> Mpivarotra voamarina</span>
              )}
              <div className="seller-stats">
                <div><strong>{rating} <Star size={14} fill="currentColor" /></strong><small>{reviews.length} hevitra</small></div>
                <div><strong>{listings.length}</strong><small>Annonce</small></div>
              </div>
            </div>
          </section>

          <div className="profile-tabs">
            <button type="button" className={tab === 'listings' ? 'active' : ''} onClick={() => setTab('listings')}>
              Annonce ({listings.length})
            </button>
            <button type="button" className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')}>
              Hevitra ({reviews.length})
            </button>
            <button type="button" className={tab === 'about' ? 'active' : ''} onClick={() => setTab('about')}>Momba azy</button>
          </div>

          <div className="tab-content">
            {tab === 'listings' && (
              listings.length ? (
                <div className="results-list">
                  {listings.map((l) => (
                    <ListingCard key={l.id} listing={l} onClick={() => navigate(`/listing/${l.id}`)}>
                      <div className="result-bottom">
                        <span>{compactPrice(l.price)}</span>
                        <span>{l.location}</span>
                      </div>
                    </ListingCard>
                  ))}
                </div>
              ) : (
                <div className="empty-state"><h3>Tsy misy annonce mbola</h3></div>
              )
            )}

            {tab === 'reviews' && (
              <div className="reviews-list">
                {tab === 'reviews' && user && (
                  <form className="review-form" onSubmit={addReview}>
                    <h3>Manome hevitra</h3>
                    <div className="rating-picker">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={n <= reviewRating ? 'active' : ''}
                          onClick={() => setReviewRating(n)}
                          aria-label={`${n} kintana`}
                        >
                          <Star size={20} fill={n <= reviewRating ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Soraty ny hevitrao..."
                    />
                    <button type="submit" className="primary-btn">Alefaso ny hevitra</button>
                  </form>
                )}
                {reviews.length ? reviews.map((r) => (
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
                )) : (
                  <div className="empty-state"><h3>Tsy misy hevitra mbola</h3></div>
                )}
              </div>
            )}

            {tab === 'about' && (
              <div className="form-card about-card">
                <h3>Momba an'i {seller.name}</h3>
                <p>Mpivarotra voasoratra ao amin'ny TSENA MADA, manolotra annonce ao {seller.location}.</p>
                <p>
                  Ny marika "Mpivarotra voamarina" dia omena rehefa voamarina ny laharana finday.
                  Tsy azo ovaina ny hevitra rehefa voapetraka.
                </p>
                <div className="safety-box"><ShieldCheck size={16} /> {SAFETY_MESSAGE}</div>
              </div>
            )}
          </div>
        </main>

        <aside className="desktop-right">
          <div className="sidebar-card">
            <h3>Mifandray amin'ny mpivarotra</h3>
            <div className="contact-buttons vertical">
              <a className="whatsapp-btn" href={whatsappUrl(seller.phone, 'profilin\'ny mpivarotra')} target="_blank" rel="noopener noreferrer">
                <Send size={17} /> WhatsApp
              </a>
              <a className="call-btn" href={callUrl(seller.phone)}><Phone size={16} /> Antso</a>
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
