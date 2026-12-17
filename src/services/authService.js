/**
 * Authentification simulée par SMS.
 * Vrai fournisseur plus tard : authService.setProvider({ requestCode, verifyCode }).
 */
import { CONFIG } from '../config';

const cleanPhone = (phone) => String(phone || '').replace(/\D/g, '');
const today = () => new Date().toISOString().slice(0, 10);

const categoryShortNames = {
  legioma: 'Legioma', trano: 'Trano', asa: 'Asa', services: 'Serivisy',
  fiara: 'Fiara', telephone: 'Finday', hafa: 'Hafa'
};

export const authService = {
  provider: null,

  setProvider(provider) {
    this.provider = provider;
  },

  /** Identifiant unique d'un vendeur : le même partout (compte, annonces, avis). */
  userIdFor(phone) {
    return `user-${cleanPhone(phone)}`;
  },

  buildAvatar(name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Mpampiasa')}&background=00C0FF&color=06222d`;
  },

  getExistingUser(phone) {
    try {
      const all = JSON.parse(localStorage.getItem('tsena_mada_users') || '[]');
      return (Array.isArray(all) ? all : []).find((u) => cleanPhone(u.phone) === cleanPhone(phone)) || null;
    } catch (err) {
      return null;
    }
  },

  async requestCode(phone) {
    if (this.provider?.requestCode) return this.provider.requestCode(phone);

    const key = `tsena_sms_${cleanPhone(phone)}_${today()}`;
    const count = Number(localStorage.getItem(key) || 0);
    if (count >= CONFIG.maxSmsPerPhonePerDay) {
      throw new Error("Trahinana ny isan'ny code azo angatahana androany.");
    }
    localStorage.setItem(key, String(count + 1));
    return new Promise((resolve) => setTimeout(() => resolve({ success: true, provider: CONFIG.smsProvider }), 500));
  },

  async verifyCode(phone, code) {
    if (this.provider?.verifyCode) return this.provider.verifyCode(phone, code);

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (String(code).trim() !== CONFIG.demoCode) {
          reject(new Error('Code tsy marina'));
          return;
        }
        const existing = this.getExistingUser(phone);
        const isAdmin = cleanPhone(phone) === cleanPhone(CONFIG.adminPhone);
        const name = existing?.name || 'Mpampiasa';
        resolve({
          id: this.userIdFor(phone),
          name,
          phone,
          location: existing?.location || 'Antananarivo',
          avatar: existing?.avatar || this.buildAvatar(name),
          role: isAdmin ? 'admin' : 'seller', // ne jamais faire confiance au rôle stocké
          verified: true, // le numéro vient d'être vérifié par SMS
          mainCategory: existing?.mainCategory || '',
          rulesAccepted: Boolean(existing?.rulesAccepted),
          rating: existing?.rating || 5,
          followers: existing?.followers || 0,
          createdAt: existing?.createdAt || Date.now()
        });
      }, 500);
    });
  },

  buildSellerName(category, city) {
    const short = categoryShortNames[category] || 'Mpivarotra';
    return `Rabe ${short} - ${String(city || '').trim() || 'Madagasikara'}`;
  }
};
