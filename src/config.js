/**
 * Configuration publique de TSENA MADA (mode simulation locale).
 * Aucun secret ici : les clés Supabase / SMS / Mobile Money iront dans .env (non versionné).
 */
export const CONFIG = {
  appName: 'TSENA MADA',
  accent: '#00c0ff',
  smsProvider: 'demo', // 'demo' | 'supabase'
  demoCode: '123456',
  adminPhone: '0340000000', // DÉMO UNIQUEMENT : le rôle admin devra venir du serveur (Supabase)
  maxImages: 5,
  maxImageSize: 800,   // px, plus petit = moins de saturation de localStorage
  imageQuality: 0.7,
  maxListingsPerDay: 10,
  maxSmsPerPhonePerDay: 5,
  premium: { min: 2000, max: 5000, days: 7 },
  badge: { price: 10000, days: 30 },
  autoReportThreshold: 3,
  paymentMethods: ['MVola', 'Orange Money', 'Airtel Money']
};

export const FORBIDDEN_WORDS = [
  'vola mialoha', 'escroc', 'arnaque', 'sandoka', 'halatra',
  'fitaovam-piadiana', 'zava-mahadomelina', 'phishing'
];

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
