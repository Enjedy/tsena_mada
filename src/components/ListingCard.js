import { MapPin, Eye, Image, BadgeCheck } from 'lucide-react';
import { compactPrice, categoryLabel, timeAgo } from '../constants';

/** Carte d'annonce : accessible au clavier, prix en étiquette sur la photo. */
export default function ListingCard({ listing, onClick, children }) {
  const onKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  };
  const sold = listing.status === 'sold';

  return (
    <article
      className={`listing-card ${sold ? 'is-sold' : ''}`}
      role="link"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={onKeyDown}
      aria-label={`${listing.title}, ${compactPrice(listing.price)}`}
    >
      <div className="listing-card-media">
        <img src={listing.images?.[0]} alt="" loading="lazy" />
        <span className="price-tag">{compactPrice(listing.price)}</span>
        {listing.isPremium && <span className="badge-premium">Premium</span>}
        {sold && <span className="badge-sold">Voavidy</span>}
        {listing.images?.length > 1 && (
          <span className="photo-count"><Image size={13} /> {listing.images.length}</span>
        )}
      </div>
      <div className="listing-card-body">
        <h3>{listing.title}</h3>
        <p className="listing-meta">
          <span><MapPin size={13} /> {listing.location}</span>
          <span>{categoryLabel(listing.category)}</span>
          <span>{timeAgo(listing.createdAt)}</span>
        </p>
        <p className="listing-desc">{listing.description}</p>
        <div className="listing-card-footer">
          <span className="seller-mini">
            <img src={listing.seller?.avatar} alt="" />
            <span>
              {listing.seller?.name}
              {listing.seller?.verified && <BadgeCheck size={13} className="verified-icon" />}
            </span>
          </span>
          <span className="listing-views"><Eye size={13} /> {listing.views || 0}</span>
        </div>
        {children}
      </div>
    </article>
  );
}
