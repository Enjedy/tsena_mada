import { MapPin, Eye, Image, ShieldCheck, BadgeCheck } from 'lucide-react';
import { compactPrice, categoryLabel, SAFETY_MESSAGE } from '../constants';

export default function ListingCard({ listing, onClick, children }) {
  return (
    <article className="listing-card" onClick={onClick}>
      <div className="listing-card-media">
        <img src={listing.images?.[0]} alt={listing.title} loading="lazy" />
        {listing.isPremium && <span className="badge-premium">Premium</span>}
        {listing.images?.length > 1 && (
          <span className="photo-count"><Image size={13} /> {listing.images.length}</span>
        )}
      </div>
      <div className="listing-card-body">
        <div className="listing-card-top">
          <h3>{listing.title}</h3>
          <strong className="listing-price">{compactPrice(listing.price)}</strong>
        </div>
        <p className="listing-meta">
          <span><MapPin size={13} /> {listing.location}</span>
          <span>{categoryLabel(listing.category)}</span>
        </p>
        <p className="listing-desc">{listing.description}</p>
        <p className="listing-safety"><ShieldCheck size={13} /> {SAFETY_MESSAGE}</p>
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
