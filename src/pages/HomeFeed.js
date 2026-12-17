import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, ShieldCheck, BadgeCheck, Image, Menu, User } from 'lucide-react';
import { listingService } from '../services/listingService';
import { dataService } from '../services/dataService';
import { CATEGORIES, SAFETY_MESSAGE, compactPrice } from '../constants';
import ActionBar from '../components/ActionBar';

export default function HomeFeed({ user }) {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [commentDrafts, setCommentDrafts] = useState({});
  const [expandedComments, setExpandedComments] = useState({});
  const [desktopNavOpen, setDesktopNavOpen] = useState(false);

  useEffect(() => {
    const favorites = dataService.getFavorites(user?.id);
    setPosts(listingService.getFeaturedListings().map((l) => ({
      ...l,
      isLiked: favorites.some((id) => String(id) === String(l.id))
    })));
  }, [user?.id]);

  const stories = useMemo(() => listingService.getSellers().slice(0, 5), []);

  const visiblePosts = useMemo(() => {
    if (activeCategory === 'all') return posts;
    return posts.filter((p) => p.category === activeCategory);
  }, [posts, activeCategory]);

  function handleLike(id) {
    if (!user) {
      navigate('/login');
      return;
    }
    const liked = dataService.toggleFavorite(user.id, id);
    setPosts((current) =>
      current.map((p) =>
        p.id === id
          ? { ...p, isLiked: liked, likes: Math.max(0, (p.likes || 0) + (liked ? 1 : -1)) }
          : p
      )
    );
    listingService.updateListing(id, (l) => ({
      ...l,
      isLiked: liked,
      likes: Math.max(0, (l.likes || 0) + (liked ? 1 : -1))
    }));
  }

  function handleComment(e, id) {
    e.preventDefault();
    e.stopPropagation();
    const text = (commentDrafts[id] || '').trim();
    if (!text) return;
    const comment = {
      id: `c-${Date.now()}`,
      author: user?.name || 'Mpampiasa',
      text,
      time: 'Vao mangana',
      avatar: user?.avatar
    };
    setPosts((current) =>
      current.map((p) => (p.id === id ? { ...p, commentsData: [...(p.commentsData || []), comment] } : p))
    );
    listingService.updateListing(id, (l) => ({ ...l, commentsData: [...(l.commentsData || []), comment] }));
    setCommentDrafts((d) => ({ ...d, [id]: '' }));
    setExpandedComments((s) => ({ ...s, [id]: true }));
  }

  async function handleShare(post) {
    const url = `${window.location.origin}/listing/${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: compactPrice(post.price), url });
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

  return (
    <div className="home-page">
      <header className="app-header">
        <div className="header-brand">
          <img src="/logo_officiel.png" alt="TSENA MADA" className="header-logo" />
          <div>
            <strong>TSENA MADA</strong>
            <span>Tolotra sy tinady eto Madagasikara</span>
          </div>
        </div>
        <nav className={`desktop-nav ${desktopNavOpen ? 'open' : ''}`}>
          <button type="button" className="desktop-nav-link active" onClick={() => navigate('/')}>An-trano</button>
          <button type="button" className="desktop-nav-link" onClick={() => navigate('/search')}>Fikarohana</button>
          <button type="button" className="desktop-nav-create" onClick={() => navigate('/create')}>
            <Plus size={16} /> Mamoaka annonce
          </button>
          <button type="button" className="desktop-nav-link" onClick={() => navigate('/notifications')}>Fampahafantarana</button>
          <button type="button" className="desktop-nav-link" onClick={() => navigate('/profile')}>Profil</button>
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-btn" onClick={() => navigate('/search')} aria-label="Fikarohana">
            <Search size={21} />
          </button>
          <button type="button" className="icon-btn desktop-menu-btn" onClick={() => setDesktopNavOpen((v) => !v)} aria-label="Menu">
            {desktopNavOpen ? <User size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <div className="desktop-layout">
        <aside className="desktop-sidebar">
          <div className="sidebar-card">
            <h3>Fidirana</h3>
            <button type="button" className="sidebar-link active" onClick={() => navigate('/')}><User size={17} /> An-trano</button>
            <button type="button" className="sidebar-link" onClick={() => navigate('/search')}><Search size={17} /> Fikarohana</button>
            <button type="button" className="sidebar-link" onClick={() => navigate('/create')}><Plus size={17} /> Mamoaka annonce</button>
            <button type="button" className="sidebar-link" onClick={() => navigate('/notifications')}><Search size={17} /> Fampahafantarana</button>
            <button type="button" className="sidebar-link" onClick={() => navigate('/profile')}><User size={17} /> Profil</button>
          </div>
          <div className="sidebar-card">
            <h3>Sokajy</h3>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`sidebar-link ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="sidebar-card safety-card">
            <ShieldCheck size={18} />
            <p>{SAFETY_MESSAGE}</p>
          </div>
        </aside>

        <main className="desktop-main">
          <section className="stories-strip">
            {stories.map((story) => (
              <button key={story.id} type="button" className="story" onClick={() => navigate(`/seller/${story.id}`)}>
                <span className="story-ring"><img src={story.avatar} alt={story.name} loading="lazy" /></span>
                <span className="story-name">{story.name}</span>
              </button>
            ))}
          </section>

          <section className="category-strip">
            <button
              type="button"
              className={`category-chip ${activeCategory === 'all' ? 'selected' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              Sokajy rehetra
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`category-chip ${activeCategory === cat.id ? 'selected' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </section>

          <div className="feed-heading">
            <h2>{activeCategory === 'all' ? 'Annonce vaovao' : CATEGORIES.find((c) => c.id === activeCategory)?.label}</h2>
            <button type="button" className="text-btn" onClick={() => navigate('/create')}>
              <Plus size={16} /> Mamoaka annonce
            </button>
          </div>

          <div className="feed-list">
            {visiblePosts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Search size={32} /></div>
                <h3>Tsia annonce amin'ity sokajy ity</h3>
                <p>Mamoaka annonce na misafidy sokajy hafa.</p>
              </div>
            ) : (
              visiblePosts.map((post) => (
                <article key={post.id} className="feed-card">
                  <button
                    type="button"
                    className="feed-author"
                    onClick={() => navigate(`/seller/${post.seller?.id}`)}
                  >
                    <img src={post.seller?.avatar} alt="" loading="lazy" />
                    <span>
                      <strong>
                        {post.seller?.name}{' '}
                        {post.seller?.verified && <BadgeCheck size={14} className="verified-icon" />}
                      </strong>
                      <small>{post.location} - {post.time}</small>
                    </span>
                  </button>

                  <button
                    type="button"
                    className="feed-photo-button"
                    onClick={() => navigate(`/listing/${post.id}`)}
                  >
                    <img src={post.images?.[0]} alt={post.title} loading="lazy" />
                    {post.isPremium && <span className="badge-premium">Premium</span>}
                    {post.images?.length > 1 && (
                      <span className="photo-count"><Image size={13} /> {post.images.length}</span>
                    )}
                  </button>

                  <div className="feed-card-content">
                    <button type="button" className="listing-title-button" onClick={() => navigate(`/listing/${post.id}`)}>
                      <h3>{post.title}</h3>
                    </button>
                    <div className="feed-price-row">
                      <strong>{compactPrice(post.price)}</strong>
                      <span>{CATEGORIES.find((c) => c.id === post.category)?.label}</span>
                    </div>
                    <p className="feed-desc">{post.description}</p>
                    <p className="feed-safety"><ShieldCheck size={13} /> {SAFETY_MESSAGE}</p>

                    <div className="engagement-row">
                      <span>{post.likes} tiako</span>
                      <span>{post.commentsData?.length || 0} fanehoan-kevitra</span>
                    </div>

                    <ActionBar
                      listing={post}
                      compact
                      onLike={() => handleLike(post.id)}
                      onComment={() => setExpandedComments((s) => ({ ...s, [post.id]: !s[post.id] }))}
                      onShare={() => handleShare(post)}
                    />

                    {expandedComments[post.id] && (
                      <div className="comments-box">
                        {(post.commentsData || []).map((c) => (
                          <div key={c.id || c.author + c.time} className="comment-item">
                            <img src={c.avatar} alt="" loading="lazy" />
                            <div>
                              <strong>{c.author} <small>{c.time}</small></strong>
                              <p>{c.text}</p>
                            </div>
                          </div>
                        ))}
                        {user ? (
                          <form className="comment-form" onSubmit={(e) => handleComment(e, post.id)}>
                            <img src={user.avatar} alt="" />
                            <input
                              value={commentDrafts[post.id] || ''}
                              onChange={(e) => setCommentDrafts((d) => ({ ...d, [post.id]: e.target.value }))}
                              placeholder="Manorata fanehoan-kevitra..."
                            />
                            <button type="submit">Alefaso</button>
                          </form>
                        ) : (
                          <button type="button" className="text-btn" onClick={() => navigate('/login')}>
                            Mila compte vao manoratra fanehoan-kevitra
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </main>

        <aside className="desktop-right">
          <div className="sidebar-card">
            <h3>Profil</h3>
            {user ? (
              <>
                <div className="side-profile">
                  <img src={user.avatar} alt="" loading="lazy" />
                  <div>
                    <strong>{user.name}</strong>
                    <small>{user.location}</small>
                  </div>
                </div>
                <button type="button" className="primary-btn full" onClick={() => navigate('/create')}>
                  <Plus size={16} /> Mamoaka annonce
                </button>
              </>
            ) : (
              <>
                <p className="side-hint">Mahita annonce tsy mila compte. Misoratra raha te hametraka.</p>
                <button type="button" className="primary-btn full" onClick={() => navigate('/login')}>Hiditra / Misoratra</button>
              </>
            )}
          </div>
          <div className="sidebar-card">
            <h3>Tanàna malaza</h3>
            {['Antananarivo', 'Toamasina', 'Mahajanga'].map((city) => (
              <button key={city} type="button" className="sidebar-link" onClick={() => navigate(`/search?tanana=${encodeURIComponent(city)}`)}>{city}</button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
