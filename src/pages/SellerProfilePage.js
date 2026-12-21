import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, CheckCircle2, Send, Phone, ShieldCheck } from 'lucide-react';
import { listingService } from '../services/listingService';
import { SAFETY_MESSAGE, callUrl, compactPrice, whatsappUrl } from '../constants';
import ListingCard from '../components/ListingCard';

export default function SellerProfilePage() {
  const { sellerId } = useParams();
  const navigate = useNavigate();
  const [seller, setSeller] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      listingService.getSeller(sellerId),
      listingService.getListingsBySeller(sellerId)
    ])
      .then(([s, l]) => { if (mounted) { setSeller(s); setListings(l); setError(''); } })
      .catch((err) => { if (mounted) setError(err.message || 'Tsy afaka naka profil.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [sellerId]);

  if (loading) return <div className="empty-state"><p>Miandry...</p></div>;
  if (error) return <div className="empty-state"><p className="auth-error">{error}</p></div>;
  if (!seller) {
    return (
      <div className="empty-state">
        <h3>Tsy hita ny mpivarotra</h3>
        <button type="button" className="primary-btn" onClick={() => navigate('/')}>Hiverina an-trano</button>
      </div>
    );
  }

  return (
    <div className="seller-page seller-profile-page">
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
              <p className="seller-location"><MapPin size={15} /> {seller.location || 'Madagasikara'}</p>
              <span className="verified-badge"><CheckCircle2 size={15} /> Mpikambana TSENA MADA</span>
              <div className="seller-stats">
                <div><strong>{listings.length}</strong><small>Annonce</small></div>
              </div>
            </div>
          </section>

          <div className="profile-tabs">
            <button type="button" className="active">Annonce ({listings.length})</button>
          </div>

          <div className="tab-content">
            {listings.length ? (
              <div className="results-list">
                {listings.map((l) => (
                  <ListingCard key={l.id} listing={l} onClick={() => navigate(`/listing/${l.id}`)}>
                    <div className="result-bottom"><span>{compactPrice(l.price)}</span><span>{l.location}</span></div>
                  </ListingCard>
                ))}
              </div>
            ) : (
              <div className="empty-state"><h3>Tsy misy annonce mbola</h3></div>
            )}
          </div>
        </main>

        <aside className="desktop-right">
          <div className="sidebar-card">
            <h3>Mifandray amin'ny mpivarotra</h3>
            <div className="contact-buttons vertical">
              <a className="whatsapp-btn" href={whatsappUrl(seller.phone, "profilin'ny mpivarotra")} target="_blank" rel="noopener noreferrer">
                <Send size={17} /> WhatsApp
              </a>
              <a className="call-btn" href={callUrl(seller.phone)}><Phone size={16} /> Antso</a>
            </div>
          </div>
          <div className="sidebar-card safety-card"><ShieldCheck size={18} /><p>{SAFETY_MESSAGE}</p></div>
        </aside>
      </div>
    </div>
  );
}
