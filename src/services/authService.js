/**
 * Authentification simulée par SMS.
 * Pour brancher un vrai fournisseur plus tard : authService.setProvider({ requestCode, verifyCode }).
 * Aucun code ni secret n'est écrit dans la console.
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

  getExistingUser(phone) {
    try {
      const all = JSON.parse(localStorage.getItem('tsena_mada_users') || '[]');
      return all.find((u) => cleanPhone(u.phone) === cleanPhone(phone)) || null;
    } catch (err) {
      return null;
    }
  },

  async requestCode(phone) {
    if (this.provider?.requestCode) return this.provider.requestCode(phone);

    const key = `tsena_sms_${cleanPhone(phone)}_${today()}`;
    const count = Number(localStorage.getItem(key) || 0);
    if (count >= CONFIG.maxSmsPerPhonePerDay) {
      throw new Error('Trahinana ny isan\'ny code azo angatahana androany.');
    }
    localStorage.setItem(key, String(count + 1));

    return new Promise((resolve) => {
      setTimeout(() => resolve({ success: true, provider: CONFIG.smsProvider }), 700);
    });
  },

  async verifyCode(phone, code) {
    if (this.provider?.verifyCode) return this.provider.verifyCode(phone, code);

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (String(code).replace(/\D/g, '').length !== 6) {
          reject(new Error('Code tsy misy'));
          return;
        }
        const existing = this.getExistingUser(phone);
        const isAdmin = cleanPhone(phone) === cleanPhone(CONFIG.adminPhone);
        const rawName = existing?.name || 'Mpampiasa';
        resolve({
          id: existing?.id || `user-${cleanPhone(phone)}`,
          name: rawName,
          phone,
          location: existing?.location || 'Antananarivo',
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(rawName)}&background=00C0FF&color=fff`,
          role: isAdmin ? 'admin' : existing?.role || 'seller',
          verified: isAdmin || Boolean(existing?.verified),
          mainCategory: existing?.mainCategory || '',
          rulesAccepted: Boolean(existing?.rulesAccepted),
          rating: existing?.rating || 5,
          followers: existing?.followers || 0,
          createdAt: existing?.createdAt || Date.now()
        });
      }, 700);
    });
  },

  buildSellerName(category, city) {
    const short = categoryShortNames[category] || 'Mpivarotra';
    const place = String(city || '').trim() || 'Madagasikara';
    return `Rabe ${short} - ${place}`;
  }
};
