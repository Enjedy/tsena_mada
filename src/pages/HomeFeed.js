import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Camera, Tag, MapPin, BadgeCheck, ShieldCheck, Home, Search, Bell, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { listingService } from '../services/listingService';
import { CATEGORIES, SAFETY_MESSAGE, categoryLabel, compactPrice, timeAgo } from '../constants';

const EMOJI = { legioma: '🥬', trano: '🏠', asa: '💼', services: '🛠️', fiara: '🚗', telephone: '📱', hafa: '📦' };

export default function HomeFeed({ user }) {
  const navigate = useNavigate();
  const storiesRef = useRef(null);
  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [storyScroll, setStoryScroll] = useState({ left: false, right: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function updateStoryScroll() {
    const el = storiesRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setStoryScroll({ left: el.scrollLeft > 8, right: el.scrollLeft < max - 8 });
  }

  function scrollStories(dir) {
    const el = storiesRef.current;
    if (!el) return;
    const amount = Math.max(220, Math.round(el.clientWidth * 0.7));
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  }

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    listingService.getListings()
      .then((data) => { if (mounted) { setPosts(data); setError(''); } })
      .catch((err) => { if (mounted) setError(err.message || 'Tsy afaka naka annonce.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const sellers = useMemo(() => {
    const seen = new Set();
    const out = [];
    for (const p of posts) {
      if (p.seller?.id && !seen.has(p.seller.id)) {
        seen.add(p.seller.id);
        out.push({ ...p.seller, cover: p.images?.[0] });
      }
      if (out.length >= 8) break;
    }
    return out;
  }, [posts]);

  useEffect(() => {
    updateStoryScroll();
    const onResize = () => updateStoryScroll();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [sellers.length]);

  const visible = activeCategory === 'all' ? posts : posts.filter((p) => p.category === activeCategory);
  const firstName = (user?.name || '').split(' ')[0];

  async function handleShare(post) {
    const url = `${window.location.origin}/listing/${post.id}`;
    try {
      if (navigator.share) await navigator.share({ title: post.title, text: compactPrice(post.price), url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); alert('Lien voakopia.'); }
    } catch (err) { /* cancelled */ }
  }

  return (
    <div className="home-page">
      <div className="desktop-layout">
        <aside className="desktop-sidebar">
          <div className="sidebar-card flat">
            <button type="button" className="sidebar-link" onClick={() => navigate(user ? '/profile' : '/login')}>
              {user ? <img className="side-avatar" src={user.avatar} alt="" /> : <span className="ico"><User size={18} /></span>}
              <strong>{user ? user.name : 'Hiditra / Hisoratra'}</strong>
            </button>
            <button type="button" className="sidebar-link active" onClick={() => navigate('/')}><span className="ico"><Home size={18} /></span>Fandraisana</button>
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

        <main className="desktop-main">
          <section className="stories-wrap" aria-label="Mpivarotra">
            <button type="button" className={`story-nav left ${storyScroll.left ? 'show' : ''}`} onClick={() => scrollStories(-1)} aria-label="Stories teo aloha" tabIndex={storyScroll.left ? 0 : -1}>
              <ChevronLeft size={22} />
            </button>
            <div className="stories-strip" ref={storiesRef} onScroll={updateStoryScroll}>
              <button type="button" className="story-card create" onClick={() => navigate('/create')}>
                <span className="story-create-top">{user ? <img src={user.avatar} alt="" /> : <User size={40} />}</span>
                <span className="story-plus"><Plus size={20} /></span>
                <span className="story-create-label">Mamoaka</span>
              </button>
              {sellers.map((s) => (
                <button key={s.id} type="button" className="story-card" onClick={() => navigate(`/seller/${s.id}`)}>
                  {s.cover && <img className="story-cover" src={s.cover} alt="" loading="lazy" />}
                  <img className="story-avatar" src={s.avatar} alt="" />
                  <span className="story-label">{s.name}</span>
                </button>
              ))}
            </div>
            <button type="button" className={`story-nav right ${storyScroll.right ? 'show' : ''}`} onClick={() => scrollStories(1)} aria-label="Stories manaraka" tabIndex={storyScroll.right ? 0 : -1}>
              <ChevronRight size={22} />
            </button>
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

          {error && <div className="empty-state card-surface"><p className="auth-error">{error}</p></div>}
          {loading ? (
            <div className="empty-state card-surface"><p>Miandry ny annonce...</p></div>
          ) : (
            <div className="feed-list">
              {visible.length === 0 ? (
                <div className="empty-state card-surface">
                  <div className="empty-icon"><Search size={32} /></div>
                  <h3>Tsy misy annonce</h3>
                  <p>Aoka ianao no voalohany hametraka annonce.</p>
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
                      <small>{timeAgo(post.createdAt)} · {post.location || 'Madagasikara'} · {categoryLabel(post.category)}</small>
                    </div>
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
                    <button type="button" onClick={() => navigate(`/listing/${post.id}`)}>Hijery ny annonce</button>
                  </div>

                  <div className="action-wrap">
                    <div className="action-bar">
                      <button type="button" className="action-btn" onClick={() => handleShare(post)}><span>Zarao</span></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        <aside className="desktop-right">
          <div className="sidebar-card flat">
            <h3>Mpivarotra</h3>
            {sellers.slice(0, 6).map((s) => (
              <button key={s.id} type="button" className="sidebar-link" onClick={() => navigate(`/seller/${s.id}`)}>
                <span className="contact-avatar"><img src={s.avatar} alt="" /><i /></span>{s.name}
              </button>
            ))}
            {sellers.length === 0 && <p className="side-hint">Mbola tsy misy mpivarotra.</p>}
          </div>
          <div className="sidebar-card safety-card"><ShieldCheck size={18} /><p>{SAFETY_MESSAGE}</p></div>
        </aside>
      </div>
    </div>
  );
}
