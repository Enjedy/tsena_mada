import { seedListings } from '../data/seedListings';
import { timeAgo } from '../constants';

const STORAGE_KEY = 'tsena_mada_listings';
const HIDDEN_FROM_PUBLIC = ['hidden', 'rejected', 'quarantine', 'pending'];
const PLACEHOLDER = 'https://via.placeholder.com/800x600?text=TSENA+MADA';
const cleanPhone = (v) => String(v || '').replace(/\D/g, '');

function isPremiumActive(listing) {
  if (!listing.isPremium) return false;
  return !listing.premiumUntil || Date.now() < Number(listing.premiumUntil);
}

function normalizeListing(listing) {
  const rawPrice = typeof listing.price === 'number' ? listing.price : Number(String(listing.price || '').replace(/\D/g, '')) || 0;
  const images = Array.isArray(listing.images) && listing.images.length ? listing.images : [PLACEHOLDER];
  const createdAt = listing.createdAt || Date.now();
  const seller = listing.seller && typeof listing.seller === 'object'
    ? listing.seller
    : { id: `user-${cleanPhone(listing.phone)}`, name: 'Mpivarotra', phone: listing.phone || '', rating: 5, reviews: 0, verified: false };

  return {
    ...listing,
    price: listing.negotiable ? null : rawPrice,
    images,
    seller,
    createdAt,
    time: timeAgo(createdAt),
    commentsData: Array.isArray(listing.commentsData) ? listing.commentsData : [],
    likes: Number(listing.likes) || 0,
    views: Number(listing.views) || 0,
    isLiked: Boolean(listing.isLiked),
    isPremium: Boolean(listing.isPremium),
    status: listing.status || 'approved',
    reports: Number(listing.reports) || 0,
    premiumUntil: listing.premiumUntil || null,
    premiumPlan: listing.premiumPlan || null
  };
}

function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    const source = Array.isArray(parsed) && parsed.length ? parsed : seedListings;
    return source.map(normalizeListing);
  } catch (err) {
    return seedListings.map(normalizeListing);
  }
}

function write(listings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    return listings;
  } catch (err) {
    console.warn('Stockage local plein, annonce non persistée.', err);
    return null;
  }
}

export const listingService = {
  getListings() {
    return read()
      .filter((l) => !HIDDEN_FROM_PUBLIC.includes(l.status))
      .map((l) => ({ ...l, isPremium: isPremiumActive(l) }));
  },

  getFeaturedListings() {
    return this.getListings().sort((a, b) => Number(b.isPremium) - Number(a.isPremium) || b.createdAt - a.createdAt);
  },

  getAllListings() {
    return read();
  },

  getByStatus(...statuses) {
    return read().filter((l) => statuses.includes(l.status));
  },

  getListingById(id) {
    return read().find((l) => String(l.id) === String(id)) || null;
  },

  getSeller(sellerId) {
    return read().find((l) => String(l.seller?.id) === String(sellerId))?.seller || null;
  },

  getSellers() {
    const seen = new Set();
    return read()
      .filter((l) => !HIDDEN_FROM_PUBLIC.includes(l.status) && l.seller && !seen.has(l.seller.id) && seen.add(l.seller.id))
      .map((l) => l.seller);
  },

  getMyListings(phone) {
    const wanted = cleanPhone(phone);
    return wanted ? read().filter((l) => cleanPhone(l.seller?.phone) === wanted) : [];
  },

  /** `phone` = numéro du COMPTE ; data.phone = numéro de contact de l'annonce. */
  async createListing(data, phone) {
    const listings = read();
    const nextId = Math.max(0, ...listings.map((l) => Number(l.id) || 0)) + 1;
    const listing = {
      id: nextId,
      title: data.title.trim(),
      description: data.description.trim(),
      negotiable: Boolean(data.negotiable),
      price: Number(String(data.price).replace(/\D/g, '')) || 0,
      category: data.category,
      location: data.location,
      images: data.images.length ? data.images : [PLACEHOLDER],
      seller: {
        id: `user-${cleanPhone(phone)}`, // même identifiant que le compte
        name: data.name || 'Mpampiasa',
        phone: data.phone || phone,
        avatar: data.avatar,
        location: data.location,
        rating: 5,
        reviews: 0,
        verified: Boolean(data.verified)
      },
      createdAt: Date.now(),
      likes: 0, commentsData: [], isLiked: false,
      isPremium: false, premiumPlan: null, premiumUntil: null,
      status: data.status || 'approved',
      reports: 0, views: 0
    };
    const persisted = write([listing, ...listings]);
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (persisted) resolve(normalizeListing(listing));
        else reject(new Error('Tsy ampy ny toerana fitahirizana. Mampihena ny sary.'));
      }, 400);
    });
  },

  updateListing(id, updater) {
    const listings = read().map((l) => (String(l.id) === String(id) ? updater(l) : l));
    write(listings);
    return listings;
  },

  incrementView(id, sessionKey) {
    const key = `tsena_view_${id}`;
    try {
      if (sessionStorage.getItem(key) === sessionKey) return read();
      sessionStorage.setItem(key, sessionKey);
    } catch (err) {
      /* mode privé : on compte quand même */
    }
    return this.updateListing(id, (l) => ({ ...l, views: (l.views || 0) + 1 }));
  },

  setStatus(id, status) {
    return this.updateListing(id, (l) => ({ ...l, status }));
  },

  markSold(id) {
    return this.setStatus(id, 'sold');
  },

  addReport(id) {
    return this.updateListing(id, (l) => ({ ...l, reports: (l.reports || 0) + 1 }));
  },

  activatePremium(id, plan, days) {
    const until = Date.now() + Number(days || 7) * 24 * 60 * 60 * 1000;
    return this.updateListing(id, (l) => ({ ...l, isPremium: true, premiumPlan: plan || 'basic', premiumUntil: until }));
  },

  removeListing(id) {
    const listings = read().filter((l) => String(l.id) !== String(id));
    write(listings);
    return listings;
  },

  findDuplicates(title, sellerPhone) {
    const clean = String(title || '').trim().toLowerCase();
    return read().filter((l) => String(l.title || '').trim().toLowerCase() === clean && String(l.seller?.phone) === String(sellerPhone));
  }
};
