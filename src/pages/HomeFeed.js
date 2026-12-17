import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Camera, Tag, MapPin, BadgeCheck, ShieldCheck, Home, Search, Bell, User, ThumbsUp } from 'lucide-react';
import { listingService } from '../services/listingService';
import { dataService } from '../services/dataService';
import { CATEGORIES, SAFETY_MESSAGE, categoryLabel, compactPrice, timeAgo } from '../constants';
import ActionBar from '../components/ActionBar';

const EMOJI = { legioma: '🥕', trano: '🏠', asa: '🛠️', services: '💼', fiara: '🚗', telephone: '📱', hafa: '🛍️' };

/** Accueil façon Facebook : raccourcis | stories + publication + fil | suggestions. */
export default function HomeFeed({ user }) {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [commentDrafts, setCommentDrafts] = useState({});
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    const favorites = dataService.getFavorites(user?.id);
    setPosts(listingService.getFeaturedListings().map((l) => ({
      ...l,
      isLiked: favorites.some((id) => String(id) === String(l.id))
    })));
  }, [user?.id]);

  const stories = useMemo(() => {
    const all = listingService.getListings();
    return listingService.getSellers().slice(0, 8).map((s) => ({ ...s, cover: all.find((l) => l.seller?.id === s.id)?.images?.[0] }));
  }, []);

  const visible = activeCategory === 'all' ? posts : posts.filter((p) => p.category === activeCategory);
  const sponsored = posts.filter((p) => p.isPremium).slice(0, 3);
  const firstName = (user?.name || '').split(' ')[0];

  function handleLike(id) {
    if (!user) { navigate('/login'); return; }
    const liked = dataService.toggleFavorite(user.id, id);
    const bump = (l) => ({ ...l, isLiked: liked, likes: Math.max(0, (l.likes || 0) + (liked ? 1 : -1)) });
    setPosts((cur) => cur.map((p) => (p.id === id ? bump(p) : p)));
    listingService.updateListing(id, bump);
  }

  function handleComment(e, id) {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    const text = (commentDrafts[id] || '').trim();
    if (!text) return;
    const comment = { id: `c-${Date.now()}`, author: user.name || 'Mpampiasa', text, time: 'Vao mangana', avatar: user.avatar };
    const add = (l) => ({ ...l, commentsData: [...(l.commentsData || []), comment] });
    setPosts((cur) => cur.map((p) => (p.id === id ? add(p) : p)));
    listingService.updateListing(id, add);
    setCommentDrafts((d) => ({ ...d, [id]: '' }));
  }

  async function handleShare(post) {
    const url = `${window.location.origin}/listing/${post.id}`;
    try {
      if (navigator.share) await navigator.share({ title: post.title, text: compactPrice(post.price), url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); alert('Lien voakopia.'); }
    } catch (err) { /* fizarana nofoanana */ }
  }

  return (
    <div className="home-page">
      <div className="desktop-layout">
        {/* ----- colonne gauche ----- */}
        <aside className="desktop-sidebar">
          <div className="sidebar-card flat">
            <button type="button" className="sidebar-link" onClick={() => navigate(user ? '/profile' : '/login')}>
              {user ? <img className="side-avatar" src={user.avatar} alt="" /> : <span className="ico"><User size={18} /></span>}
              <strong>{user ? user.name : 'Hiditra / Misoratra'}</strong>
            </button>
            <button type="button" className="sidebar-link active" onClick={() => navigate('/')}><span className="ico"><Home size={18} /></span>An-trano</button>
            <button type="button" className="sidebar-link" onClick={() => navigate('/search')}><span className="ico"><Search size={18} /></span>Fikarohana</button>
            <button type="button" className="sidebar-link" onClick={() => navigate('/notifications')}><span className="ico"><Bell size={18} /></span>Fampahafantarana</button>
            <button type="button" className="sidebar-link" onClick={() => navigate('/create')}><span className="ico"><Plus size={18} /></span>Mamoaka annonce</button>
          </div>
          <div className="sidebar-card flat">
            <h3>Sokajy</h3>
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" className={`sidebar-link ${activeCategory === c.id ? 'active' : ''}`} onClick={() => setActiveCategory(activeCategory === c.id ? 'all' : c.id)}>
                <span className="ico">{EMOJI[c.id]}</span>{c.label}
              </button>
            ))}
          </div>
        </aside>

        {/* ----- fil central ----- */}
        <main className="desktop-main">
          <section className="stories-strip" aria-label="Mpivarotra">
            <button type="button" className="story-card create" onClick={() => navigate('/create')}>
              <span className="story-create-top">{user ? <img src={user.avatar} alt="" /> : <User size={40} />}</span>
              <span className="story-plus"><Plus size={20} /></span>
              <span className="story-create-label">Mamoaka</span>
            </button>
            {stories.map((s) => (
              <button key={s.id} type="button" className="story-card" onClick={() => navigate(`/seller/${s.id}`)}>
                {s.cover && <img className="story-cover" src={s.cover} alt="" loading="lazy" />}
                <img className="story-avatar" src={s.avatar} alt="" />
                <span className="story-label">{s.name}</span>
              </button>
            ))}
          </section>

          <section className="composer card-surface">
            <div className="composer-row">
              <button type="button" className="topbar-avatar" onClick={() => navigate(user ? '/profile' : '/login')} aria-label="Profil">
                <img src={user?.avatar || 'https://ui-avatars.com/api/?name=T+M&background=1877f2&color=fff'} alt="" />
              </button>
              <button type="button" className="composer-pill" onClick={() => navigate('/create')}>
                {firstName ? `Inona no tianao amidy, ${firstName}?` : 'Inona no tianao amidy?'}
              </button>
            </div>
            <div className="composer-actions">
              <button type="button" onClick={() => navigate('/create')}><Camera size={20} className="c-green" /> Sary</button>
              <button type="button" onClick={() => navigate('/create')}><Tag size={20} className="c-blue" /> Vidiny</button>
              <button type="button" onClick={() => navigate('/create')}><MapPin size={20} className="c-red" /> Tanàna</button>
            </div>
          </section>

          <section className="category-strip" aria-label="Sokajy">
            <button type="button" className={`category-chip ${activeCategory === 'all' ? 'selected' : ''}`} onClick={() => setActiveCategory('all')}>Rehetra</button>
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" className={`category-chip ${activeCategory === c.id ? 'selected' : ''}`} onClick={() => setActiveCategory(c.id)}>
                {EMOJI[c.id]} {c.label}
              </button>
            ))}
          </section>

          <div className="feed-list">
            {visible.length === 0 ? (
              <div className="empty-state card-surface">
                <div className="empty-icon"><Search size={32} /></div>
                <h3>Tsy misy annonce amin'ity sokajy ity</h3>
                <button type="button" className="primary-btn" onClick={() => navigate('/create')}>Mamoaka annonce</button>
              </div>
            ) : visible.map((post) => (
              <article key={post.id} className="feed-card">
                <header className="fb-post-head">
                  <button type="button" onClick={() => navigate(`/seller/${post.seller?.id}`)} aria-label={post.seller?.name}>
                    <img src={post.seller?.avatar} alt="" loading="lazy" />
                  </button>
                  <div>
                    <button type="button" className="fb-author-name" onClick={() => navigate(`/seller/${post.seller?.id}`)}>
                      {post.seller?.name}{post.seller?.verified && <BadgeCheck size={15} className="verified-icon" />}
                    </button>
                    <small>{timeAgo(post.createdAt)} · {post.location} · {categoryLabel(post.category)}</small>
                  </div>
                  {post.isPremium && <span className="sponsor-chip">Premium</span>}
                </header>

                <div className="fb-post-text">
                  <button type="button" onClick={() => navigate(`/listing/${post.id}`)}><h3>{post.title}</h3></button>
                  <p>{post.description}</p>
                </div>

                <button type="button" className="feed-photo-button" onClick={() => navigate(`/listing/${post.id}`)} aria-label={post.title}>
                  <img src={post.images?.[0]} alt="" loading="lazy" />
                  {post.images?.length > 1 && <span className="photo-count">+{post.images.length - 1}</span>}
                </button>
                <div className="fb-price-bar">
                  <strong>{compactPrice(post.price)}</strong>
                  <button type="button" onClick={() => navigate(`/listing/${post.id}`)}>Jereo ny annonce</button>
                </div>

                <div className="engagement-row">
                  <span className="like-count"><span className="like-dot"><ThumbsUp size={11} fill="currentColor" /></span>{post.likes}</span>
                  <button type="button" onClick={() => setExpanded((s) => ({ ...s, [post.id]: !s[post.id] }))}>
                    {post.commentsData?.length || 0} hevitra
                  </button>
                </div>

                <ActionBar
                  listing={post}
                  compact
                  onLike={() => handleLike(post.id)}
                  onComment={() => setExpanded((s) => ({ ...s, [post.id]: !s[post.id] }))}
                  onShare={() => handleShare(post)}
                />

                {expanded[post.id] && (
                  <div className="comments-box">
                    {(post.commentsData || []).map((c) => (
                      <div key={c.id || c.author + c.time} className="comment-item">
                        <img src={c.avatar} alt="" loading="lazy" />
                        <div><strong>{c.author}</strong><p>{c.text}</p><small>{c.time}</small></div>
                      </div>
                    ))}
                    {user ? (
                      <form className="comment-form" onSubmit={(e) => handleComment(e, post.id)}>
                        <img src={user.avatar} alt="" />
                        <input value={commentDrafts[post.id] || ''} onChange={(e) => setCommentDrafts((d) => ({ ...d, [post.id]: e.target.value }))} placeholder="Manorata hevitra..." />
                        <button type="submit">Alefaso</button>
                      </form>
                    ) : (
                      <button type="button" className="text-btn" onClick={() => navigate('/login')}>Hiditra vao afaka manoratra hevitra</button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </main>

        {/* ----- colonne droite ----- */}
        <aside className="desktop-right">
          {sponsored.length > 0 && (
            <div className="sidebar-card flat">
              <h3>Voatolotra</h3>
              {sponsored.map((p) => (
                <button key={p.id} type="button" className="mini-ad" onClick={() => navigate(`/listing/${p.id}`)}>
                  <img src={p.images?.[0]} alt="" loading="lazy" />
                  <span><strong>{p.title}</strong><small>{compactPrice(p.price)} · {p.location}</small></span>
                </button>
              ))}
            </div>
          )}
          <div className="sidebar-card flat">
            <h3>Mpivarotra</h3>
            {stories.slice(0, 6).map((s) => (
              <button key={s.id} type="button" className="sidebar-link" onClick={() => navigate(`/seller/${s.id}`)}>
                <span className="contact-avatar"><img src={s.avatar} alt="" /><i /></span>{s.name}
              </button>
            ))}
          </div>
          <div className="sidebar-card safety-card"><ShieldCheck size={18} /><p>{SAFETY_MESSAGE}</p></div>
        </aside>
      </div>
    </div>
  );
}
