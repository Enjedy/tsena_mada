/**
 * Configuration publique de TSENA MADA (mode simulation locale).
 * Aucun secret n'est stocké ici : lors du branchement d'un vrai fournisseur SMS
 * ou Mobile Money, les clés iront dans un fichier .env non versionné.
 */
export const CONFIG = {
  appName: 'TSENA MADA',
  accent: '#00c0ff',
  smsProvider: 'demo', // 'demo' | 'supabase' | autre fournisseur plus tard
  demoCode: '123456',
  adminPhone: '0340000000',
  maxImages: 5,
  maxImageSize: 1024,
  imageQuality: 0.78,
  maxListingsPerDay: 10,
  maxSmsPerPhonePerDay: 5,
  premium: { min: 2000, max: 5000, days: 7 },
  badge: { price: 10000, days: 30 },
  firstListingReviewsRequired: 5,
  autoReportThreshold: 3,
  paymentMethods: ['MVola', 'Orange Money', 'Airtel Money']
};

/** Mots déclenchant une quarantaine automatique à la publication. */
export const FORBIDDEN_WORDS = [
  'vola mialoha', 'escroc', 'arnaque', 'sandoka', 'halatra',
  'fitaovam-piadiana', 'zava-mahadomelina', 'phishing'
];

/** prix d'une annonce premium selon l'option choisie, 7 jours. */
export const PREMIUM_PLANS = [
  { id: 'basic', price: 2000, label: 'Premium tsotra' },
  { id: 'plus', price: 3500, label: 'Premium miakatra' },
  { id: 'top', price: 5000, label: 'Premium ambony indrindra' }
];

export const STORAGE_KEYS = {
  user: 'tsena_mada_user',
  listings: 'tsena_mada_listings',
  users: 'tsena_mada_users',
  favorites: 'tsena_mada_favorites',
  reviews: 'tsena_mada_reviews',
  reports: 'tsena_mada_reports',
  notifications: 'tsena_mada_notifications',
  payments: 'tsena_mada_payments',
  sanctions: 'tsena_mada_sanctions',
  requests: 'tsena_mada_requests',
  settings: 'tsena_mada_settings'
};
