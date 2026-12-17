/**
 * Couche d'accès aux données locales.
 * Chaque "table" du cahier des charges est simulée par une clé localStorage :
 * users, favoris, avis, signalements, notifications, paiements, sanctions, demandes.
 * Le daya sera remplacé par Supabase plus tard sans changer les signatures.
 */
import { STORAGE_KEYS, CONFIG } from '../config';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (err) {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return value;
  } catch (err) {
    console.warn('Tsy ampy ny toerana fitahirizana.', err);
    return null;
  }
}

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const same = (a, b) => String(a || '') === String(b || '');

// Avis de démonstration, en lecture seule : ils ne peuvent pas être modifiés depuis l'application.
const seedReviews = {
  'seller-1': [
    { author: 'Tahina', text: 'Mpivarotra matotra, entana mifanaraka amin\'ny famaritana.', rating: 5, time: 'Herinandro lasa' },
    { author: 'Rakoto', text: 'Fifanakalozana mora sy fanaterana haingana.', rating: 5, time: '2 volana lasa' }
  ],
  default: [
    { author: 'Noro', text: 'Sary marina, manoro an\'ity mpivarotra ity aho.', rating: 4, time: '3 volana lasa' }
  ]
};

export const dataService = {
  /* ---------- users ---------- */
  getUsers() {
    return read(STORAGE_KEYS.users, []);
  },

  saveUser(user) {
    if (!user) return null;
    const users = this.getUsers().filter((u) => !same(u.id, user.id) && !same(u.phone, user.phone));
    write(STORAGE_KEYS.users, [...users, user]);
    write(STORAGE_KEYS.user, JSON.stringify(user));
    return user;
  },

  isBlocked(phone) {
    return this.getSanctions().some((s) => same(s.phone, phone) && s.level === 3 && (!s.until || Date.now() < s.until));
  },

  /* ---------- favoris ---------- */
  getFavorites(userId) {
    return read(STORAGE_KEYS.favorites, []).filter((f) => same(f.userId, userId)).map((f) => f.listingId);
  },

  toggleFavorite(userId, listingId) {
    const all = read(STORAGE_KEYS.favorites, []);
    const exists = all.some((f) => same(f.userId, userId) && same(f.listingId, listingId));
    const next = exists
      ? all.filter((f) => !(same(f.userId, userId) && same(f.listingId, listingId)))
      : [...all, { userId, listingId, createdAt: Date.now() }];
    write(STORAGE_KEYS.favorites, next);
    return !exists;
  },

  /* ---------- avis (non modifiables) ---------- */
  getReviews(sellerId) {
    const stored = read(STORAGE_KEYS.reviews, [])
      .filter((r) => same(r.sellerId, sellerId))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const demo = (seedReviews[sellerId] || seedReviews.default).map((r, i) => ({
      ...r, id: `seed-${sellerId}-${i}`, sellerId
    }));
    const existingAuthors = new Set(stored.map((r) => r.author));
    return [...stored, ...demo.filter((r) => !existingAuthors.has(r.author))];
  },

  addReview(review) {
    const reviews = read(STORAGE_KEYS.reviews, []);
    const next = [{ ...review, id: uid(), createdAt: Date.now() }, ...reviews];
    write(STORAGE_KEYS.reviews, next);
    return next[0];
  },

  /* ---------- signalements ---------- */
  getReports() {
    return read(STORAGE_KEYS.reports, []);
  },

  reportListing(listingId, reporterId, reason) {
    const reports = this.getReports();
    const already = reports.some((r) => same(r.listingId, listingId) && same(r.reporterId, reporterId));
    if (already) return { added: false, count: reports.filter((r) => same(r.listingId, listingId)).length };
    const next = [{ id: uid(), listingId, reporterId, reason, time: 'Vao mangana', createdAt: Date.now() }, ...reports];
    write(STORAGE_KEYS.reports, next);
    return { added: true, count: next.filter((r) => same(r.listingId, listingId)).length };
  },

  /* ---------- notifications ---------- */
  getNotifications(userId) {
    return read(STORAGE_KEYS.notifications, [])
      .filter((n) => !n.userId || same(n.userId, userId) || same(n.userId, 'all'))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  },

  pushNotification(notification) {
    const all = read(STORAGE_KEYS.notifications, []);
    const next = [{ id: uid(), unread: true, time: 'Vao mangana', createdAt: Date.now(), ...notification }, ...all];
    write(STORAGE_KEYS.notifications, next.slice(0, 120));
    return next[0];
  },

  markNotificationRead(id) {
    const next = read(STORAGE_KEYS.notifications, []).map((n) => (same(n.id, id) ? { ...n, unread: false } : n));
    write(STORAGE_KEYS.notifications, next);
  },

  markAllRead(userId) {
    const next = read(STORAGE_KEYS.notifications, []).map((n) =>
      !n.userId || same(n.userId, userId) || same(n.userId, 'all') ? { ...n, unread: false } : n
    );
    write(STORAGE_KEYS.notifications, next);
  },

  /* ---------- paiements ---------- */
  getPayments() {
    return read(STORAGE_KEYS.payments, []);
  },

  createPayment(payment) {
    const next = [{ id: uid(), status: 'pending', createdAt: Date.now(), ...payment }, ...this.getPayments()];
    write(STORAGE_KEYS.payments, next);
    return next[0];
  },

  confirmPayment(id) {
    const next = this.getPayments().map((p) => (same(p.id, id) ? { ...p, status: 'confirmed', confirmedAt: Date.now() } : p));
    write(STORAGE_KEYS.payments, next);
    return next.find((p) => same(p.id, id)) || null;
  },

  /* ---------- sanctions ---------- */
  getSanctions() {
    return read(STORAGE_KEYS.sanctions, []);
  },

  addSanction(sanction) {
    const next = [{ id: uid(), date: Date.now(), ...sanction }, ...this.getSanctions()];
    write(STORAGE_KEYS.sanctions, next);
    return next[0];
  },

  /* ---------- demandes admin ---------- */
  getRequests() {
    return read(STORAGE_KEYS.requests, []);
  },

  createRequest(request) {
    const next = [{ id: uid(), status: 'pending', createdAt: Date.now(), ...request }, ...this.getRequests()];
    write(STORAGE_KEYS.requests, next);
    return next[0];
  },

  resolveRequest(id) {
    const next = this.getRequests().map((r) => (same(r.id, id) ? { ...r, status: 'done' } : r));
    write(STORAGE_KEYS.requests, next);
  },

  /* ---------- réglages admin ---------- */
  getSettings() {
    const stored = localStorage.getItem(STORAGE_KEYS.settings);
    try {
      return { freePremiumFirstMonth: false, adsEnabled: true, ...(stored ? JSON.parse(stored) : {}) };
    } catch (err) {
      return { freePremiumFirstMonth: false, adsEnabled: true };
    }
  },

  saveSettings(patch) {
    const next = { ...this.getSettings(), ...patch };
    write(STORAGE_KEYS.settings, next);
    return next;
  },

  /* ---------- statistiques ---------- */
  getStats(listings) {
    const confirmed = this.getPayments().filter((p) => p.status === 'confirmed');
    return {
      users: this.getUsers().length,
      listings: listings.length,
      revenue: confirmed.reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
      pending: listings.filter((l) => l.status === 'pending').length,
      reports: this.getReports().length,
      payments: this.getPayments().filter((p) => p.status === 'pending').length
    };
  },

  resetDemo() {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  }
};

export { CONFIG };
