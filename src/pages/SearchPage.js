import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin, X, ShieldCheck } from 'lucide-react';
import { listingService } from '../services/listingService';
import { CATEGORIES, CITIES, SAFETY_MESSAGE } from '../constants';
import ListingCard from '../components/ListingCard';

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(searchParams.get('sokajy') || '');
  const [location, setLocation] = useState(searchParams.get('tanana') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('recent');
  const [showFilters, setShowFilters] = useState(true);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    listingService.getListings()
      .then((data) => { if (mounted) { setAll(data); setError(''); } })
      .catch((err) => { if (mounted) setError(err.message || 'Tsy afaka naka annonce.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = Number(minPrice) || 0;
    const max = Number(maxPrice) || Infinity;
    const results = all.filter((l) => {
      const matchQuery = !q || (l.title || '').toLowerCase().includes(q) || (l.description || '').toLowerCase().includes(q) || (l.location || '').toLowerCase().includes(q) || String(l.seller?.name || '').toLowerCase().includes(q);
      const matchCat = !category || l.category === category;
      const matchLoc = !location || l.location === location;
      const priceNum = Number(l.price) || 0;
      const matchPrice = priceNum >= min && priceNum <= max;
      return matchQuery && matchCat && matchLoc && matchPrice;
    });
    return [...results].sort((a, b) => {
      if (sort === 'cheap') return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sort === 'expensive') return (Number(b.price) || 0) - (Number(a.price) || 0);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }, [all, query, category, location, minPrice, maxPrice, sort]);

  function reset() {
    setQuery(''); setCategory(''); setLocation(''); setMinPrice(''); setMaxPrice(''); setSort('recent');
  }
  const hasFilters = Boolean(query || category || location || minPrice || maxPrice);

  return (
    <div className="search-page">
      <header className="page-header">
        <div>
          <h1>Fikarohana</h1>
          <span className="page-subtitle">Mitady annonce ao amin'ny base de données</span>
        </div>
        <button type="button" className="icon-btn" onClick={() => setShowFilters((s) => !s)} title="Sivana">
          {showFilters ? <X size={20} /> : <SlidersHorizontal size={20} />}
        </button>
      </header>

      <div className="desktop-layout search-layout">
        <aside className="desktop-sidebar">
          {showFilters && (
            <section className="filters-card">
              <div className="filter-label">Sokajy</div>
              <div className="filter-chips vertical">
                <button type="button" className={`category-chip ${!category ? 'selected' : ''}`} onClick={() => setCategory('')}>Sokajy rehetra</button>
                {CATEGORIES.map((cat) => (
                  <button key={cat.id} type="button" className={`category-chip ${category === cat.id ? 'selected' : ''}`} onClick={() => setCategory(cat.id)}>{cat.label}</button>
                ))}
              </div>
              <div className="filter-grid">
                <label><span>Tanàna</span>
                  <select value={location} onChange={(e) => setLocation(e.target.value)}>
                    <option value="">Tanàna rehetra</option>
                    {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                  </select>
                </label>
                <label><span>Vidiny ambany indrindra (Ar)</span>
                  <input type="number" min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" />
                </label>
                <label><span>Vidiny ambony indrindra (Ar)</span>
                  <input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="1000000" />
                </label>
                <label><span>Filaharana</span>
                  <select value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="recent">Vaovao indrindra</option>
                    <option value="cheap">Mora indrindra</option>
                    <option value="expensive">Lafo indrindra</option>
                  </select>
                </label>
              </div>
              {hasFilters && <button type="button" className="text-btn reset-btn" onClick={reset}><X size={15} /> Fafana ny sivana</button>}
            </section>
          )}
          <div className="sidebar-card safety-card"><ShieldCheck size={18} /><p>{SAFETY_MESSAGE}</p></div>
        </aside>

        <main className="desktop-main">
          <div className="search-box-wrap">
            <div className="search-box">
              <Search size={20} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Mitady annonce, tanàna na mpivarotra..." />
              {query && <button type="button" onClick={() => setQuery('')} aria-label="Fafana"><X size={18} /></button>}
            </div>
          </div>
          <div className="filter-chips mobile-chips">
            <button type="button" className={`category-chip ${!category ? 'selected' : ''}`} onClick={() => setCategory('')}>Rehetra</button>
            {CATEGORIES.map((cat) => (
              <button key={cat.id} type="button" className={`category-chip ${category === cat.id ? 'selected' : ''}`} onClick={() => setCategory(cat.id)}>{cat.label}</button>
            ))}
          </div>
          <div className="results-meta"><strong>{filtered.length}</strong> annonce hita{location && <span className="meta-location"><MapPin size={13} /> {location}</span>}</div>
          {error && <p className="auth-error">{error}</p>}
          {loading ? <div className="empty-state"><p>Miandry...</p></div> : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Search size={32} /></div>
              <h3>Tsy misy annonce mifanaraka</h3>
              <p>Ovay ny teny na ny sivana.</p>
              <button type="button" className="primary-btn" onClick={reset}>Averina ny sivana</button>
            </div>
          ) : (
            <div className="results-list">
              {filtered.map((listing) => (
                <ListingCard key={listing.id} listing={listing} onClick={() => navigate(`/listing/${listing.id}`)} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
