import { Heart, MessageCircle, Share2, Phone, Send, Flag } from 'lucide-react';
import { callUrl, whatsappUrl } from '../constants';

export default function ActionBar({
  listing,
  onLike,
  onComment,
  onShare,
  onReport,
  compact = false
}) {
  const sellerPhone = listing.seller?.phone;
  const sellerName = listing.seller?.name || 'mpivarotra';

  const actions = [
    {
      key: 'like',
      icon: Heart,
      label: compact ? String(listing.likes || 0) : 'Tiako',
      active: listing.isLiked,
      onClick: onLike
    },
    {
      key: 'comment',
      icon: MessageCircle,
      label: compact ? String(listing.commentsData?.length || 0) : 'Fanehoan-kevitra',
      onClick: onComment
    },
    {
      key: 'share',
      icon: Share2,
      label: 'Zara',
      onClick: onShare
    }
  ];

  return (
    <div className={`action-bar ${compact ? 'compact' : ''}`}>
      {actions.map(({ key, icon: Icon, label, active, onClick }) => (
        <button
          key={key}
          type="button"
          className={`action-btn ${active ? 'active' : ''}`}
          onClick={onClick}
          title={label}
        >
          <Icon size={compact ? 17 : 19} fill={active ? 'currentColor' : 'none'} />
          <span>{label}</span>
        </button>
      ))}
      <a
        className="action-btn whatsapp"
        href={whatsappUrl(sellerPhone, listing.title)}
        target="_blank"
        rel="noopener noreferrer"
        title="WhatsApp"
      >
        <Send size={compact ? 17 : 19} />
        <span>WhatsApp</span>
      </a>
      <a className="action-btn call" href={callUrl(sellerPhone)} title={`Antso ${sellerName}`}>
        <Phone size={compact ? 17 : 19} />
        <span>Antso</span>
      </a>
      {onReport && (
        <button type="button" className="action-btn report" onClick={onReport} title="Mitaty annonce">
          <Flag size={compact ? 17 : 19} />
          <span>Mitaty</span>
        </button>
      )}
    </div>
  );
}
