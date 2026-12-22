import { ThumbsUp, MessageCircle, Share2, Phone, Send, Flag } from 'lucide-react';
import { callUrl, whatsappUrl } from '../constants';

/** Barre d'actions façon Facebook : Tiako | Hevitra | Zara, puis contact direct. */
export default function ActionBar({ listing, onLike, onComment, onShare, onReport, compact = false }) {
  const phone = listing.seller?.phone;
  const size = compact ? 18 : 19;
  const actions = [
    { key: 'like', icon: ThumbsUp, label: 'Tiako', active: listing.isLiked, onClick: onLike },
    { key: 'comment', icon: MessageCircle, label: 'Hevitra', onClick: onComment },
    { key: 'share', icon: Share2, label: 'Hizara', onClick: onShare },
    ...(onReport ? [{ key: 'report', icon: Flag, label: 'Hitahiry', onClick: onReport }] : [])
  ];

  return (
    <div className={`action-wrap ${compact ? 'compact' : ''}`}>
      <div className="action-bar">
        {actions.map(({ key, icon: Icon, label, active, onClick }) => (
          <button key={key} type="button" className={`action-btn ${active ? 'active' : ''}`} onClick={onClick} aria-pressed={key === 'like' ? Boolean(active) : undefined}>
            <Icon size={size} fill={active ? 'currentColor' : 'none'} /><span>{label}</span>
          </button>
        ))}
      </div>
      <div className="contact-row">
        <a className="whatsapp-btn" href={whatsappUrl(phone, listing.title)} target="_blank" rel="noopener noreferrer">
          <Send size={size} /> WhatsApp
        </a>
        <a className="call-btn" href={callUrl(phone)}><Phone size={size} /> Antso</a>
      </div>
    </div>
  );
}
