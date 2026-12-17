/**
 * Couche d'accès aux données locales (une clé localStorage par "table").
 * Les signatures sont conçues pour être remplacées par Supabase sans changer les pages.
 */
import { STORAGE_KEYS, CONFIG } from '../config';

function readList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function writeJSON(key, value) {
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

// Avis de démonstration : uniquement pour les vendeurs de démo (id "seed-…").
const seedReviews = {
  'seed-1': [
    { author: 'Tahina', text: "Mpivarotra matotra, entana mifanaraka amin'ny famaritana.", rating: 5, time: 'Herinandro lasa' },
    { author: 'Rakoto', text: 'Fifanakalozana mora sy fanaterana haingana.', rating: 5, time: '2 volana lasa' }
  ],
  default: [
    { author: 'Noro', text: "Sary marina, manoro an'ity mpivarotra ity aho.", rating: 4, time: '3 volana lasa' }
  ]
};

const visibleTo = (n, userId, isAdmin) =>
  !n.userId || same(n.userId, 'all') || same(n.userId, userId) || (isAdmin && same(n.userId, 'admin'));

export const dataService = {
  /* ---------- session ---------- */
  getCurrentUser() {
    try {
      let value = JSON.parse(localStorage.getItem(STORAGE_KEYS.user));
      if (typeof value === 'string') value = JSON.parse(value); // anciens comptes double-sérialisés
      return value && typeof value === 'object' ? value : null;
    } catch (err) {
      return null;
    }
  },

  setCurrentUser(user) {
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } catch (err) {
      console.warn('Session non sauvegardée.', err);
    }
  },

  clearCurrentUser() {
    localStorage.removeItem(STORAGE_KEYS.user);
  },

  /* ---------- users ---------- */
  getUsers() {
    return readList(STORAGE_KEYS.users);
  },

  saveUser(user) {
    if (!user) return null;
    const users = this.getUsers().filter((u) => !same(u.id, user.id) && !same(u.phone, user.phone));
    writeJSON(STORAGE_KEYS.users, [...users, user]);
    this.setCurrentUser(user);
    return user;
  },

  updateUser(id, patch) {
    const users = this.getUsers();
    const index = users.findIndex((u) => same(u.id, id));
    if (index < 0) return null;
    const next = { ...users[index], ...patch };
    users[index] = next;
    writeJSON(STORAGE_KEYS.users, users);
    if (same(this.getCurrentUser()?.id, id)) this.setCurrentUser(next);
    return next;
  },

  isBlocked(phone) {
    return this.getSanctions().some((s) => same(s.phone, phone) && s.level === 3 && (!s.until || Date.now() < s.until));
  },

  /* ---------- favoris ---------- */
  getFavorites(userId) {
    return readList(STORAGE_KEYS.favorites).filter((f) => same(f.userId, userId)).map((f) => f.listingId);
  },

  toggleFavorite(userId, listingId) {
    const all = readList(STORAGE_KEYS.favorites);
    const exists = all.some((f) => same(f.userId, userId) && same(f.listingId, listingId));
    const next = exists
      ? all.filter((f) => !(same(f.userId, userId) && same(f.listingId, listingId)))
      : [...all, { userId, listingId, createdAt: Date.now() }];
    writeJSON(STORAGE_KEYS.favorites, next);
    return !exists;
  },

  /* ---------- avis ---------- */
  getReviews(sellerId) {
    const stored = readList(STORAGE_KEYS.reviews)
      .filter((r) => same(r.sellerId, sellerId))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!String(sellerId).startsWith('seed-')) return stored;
    const demo = (seedReviews[sellerId] || seedReviews.default).map((r, i) => ({
      ...r, id: `seed-${sellerId}-${i}`, sellerId
    }));
    return [...stored, ...demo];
  },

  /** Un seul avis par auteur et par vendeur ; on ne peut pas se noter soi-même. */
  addReview(review) {
    if (!review.authorId || same(review.authorId, review.sellerId)) return null;
    const rest = readList(STORAGE_KEYS.reviews).filter(
      (r) => !(same(r.sellerId, review.sellerId) && same(r.authorId, review.authorId))
    );
    const entry = { ...review, id: uid(), createdAt: Date.now() };
    writeJSON(STORAGE_KEYS.reviews, [entry, ...rest]);
    return entry;
  },

  /* ---------- signalements (compte obligatoire, un par personne) ---------- */
  getReports() {
    return readList(STORAGE_KEYS.reports);
  },

  reportListing(listingId, reporterId, reason) {
    const reports = this.getReports();
    const count = () => reports.filter((r) => same(r.listingId, listingId)).length;
    if (!reporterId) return { added: false, count: count(), needsLogin: true };
    if (reports.some((r) => same(r.listingId, listingId) && same(r.reporterId, reporterId))) {
      return { added: false, count: count() };
    }
    const next = [{ id: uid(), listingId, reporterId, reason, createdAt: Date.now() }, ...reports];
    writeJSON(STORAGE_KEYS.reports, next);
    return { added: true, count: next.filter((r) => same(r.listingId, listingId)).length };
  },

  /* ---------- notifications ---------- */
  getNotifications(userId) {
    const isAdmin = this.getCurrentUser()?.role === 'admin';
    return readList(STORAGE_KEYS.notifications)
      .filter((n) => visibleTo(n, userId, isAdmin))
      .map((n) => ({ ...n, time: n.createdAt ? timeLabel(n.createdAt) : n.time }))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  },

  pushNotification(notification) {
    const all = readList(STORAGE_KEYS.notifications);
    const next = [{ id: uid(), unread: true, createdAt: Date.now(), ...notification }, ...all];
    writeJSON(STORAGE_KEYS.notifications, next.slice(0, 120));
    return next[0];
  },

  markNotificationRead(id) {
    writeJSON(STORAGE_KEYS.notifications, readList(STORAGE_KEYS.notifications).map((n) => (same(n.id, id) ? { ...n, unread: false } : n)));
  },

  markAllRead(userId) {
    const isAdmin = this.getCurrentUser()?.role === 'admin';
    writeJSON(
      STORAGE_KEYS.notifications,
      readList(STORAGE_KEYS.notifications).map((n) => (visibleTo(n, userId, isAdmin) ? { ...n, unread: false } : n))
    );
  },

  /* ---------- paiements ---------- */
  getPayments() {
    return readList(STORAGE_KEYS.payments);
  },

  createPayment(payment) {
    const next = [{ id: uid(), status: 'pending', createdAt: Date.now(), ...payment }, ...this.getPayments()];
    writeJSON(STORAGE_KEYS.payments, next);
    return next[0];
  },

  confirmPayment(id) {
    const next = this.getPayments().map((p) => (same(p.id, id) ? { ...p, status: 'confirmed', confirmedAt: Date.now() } : p));
    writeJSON(STORAGE_KEYS.payments, next);
    return next.find((p) => same(p.id, id)) || null;
  },

  /* ---------- sanctions ---------- */
  getSanctions() {
    return readList(STORAGE_KEYS.sanctions);
  },

  addSanction(sanction) {
    const next = [{ id: uid(), date: Date.now(), ...sanction }, ...this.getSanctions()];
    writeJSON(STORAGE_KEYS.sanctions, next);
    return next[0];
  },

  /* ---------- demandes admin ---------- */
  getRequests() {
    return readList(STORAGE_KEYS.requests);
  },

  createRequest(request) {
    const next = [{ id: uid(), status: 'pending', createdAt: Date.now(), ...request }, ...this.getRequests()];
    writeJSON(STORAGE_KEYS.requests, next);
    return next[0];
  },

  resolveRequest(id) {
    writeJSON(STORAGE_KEYS.requests, this.getRequests().map((r) => (same(r.id, id) ? { ...r, status: 'done' } : r)));
  },

  /* ---------- réglages admin ---------- */
  getSettings() {
    const defaults = { freePremiumFirstMonth: false, adsEnabled: true };
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || '{}');
      return { ...defaults, ...(stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {}) };
    } catch (err) {
      return defaults;
    }
  },

  saveSettings(patch) {
    const next = { ...this.getSettings(), ...patch };
    writeJSON(STORAGE_KEYS.settings, next);
    return next;
  },

  /* ---------- statistiques ---------- */
  getStats(listings) {
    const payments = this.getPayments();
    return {
      users: this.getUsers().length,
      listings: listings.length,
      revenue: payments.filter((p) => p.status === 'confirmed').reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
      pending: listings.filter((l) => ['pending', 'quarantine'].includes(l.status)).length,
      reports: this.getReports().length,
      payments: payments.filter((p) => p.status === 'pending').length
    };
  },

  resetDemo() {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  }
};

function timeLabel(ts) {
  const m = Math.floor(Math.max(0, Date.now() - ts) / 60000);
  if (m < 1) return 'Vao mangana';
  if (m < 60) return `${m} minitra lasa`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ora lasa`;
  return `${Math.floor(h / 24)} andro lasa`;
}

export { CONFIG };
