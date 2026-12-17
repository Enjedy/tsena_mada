/**
 * Modération automatique (simulation locale).
 * Décide : publié directement, en attente (pending) ou en quarantaine.
 * Règle de confiance : la TOUTE PREMIÈRE annonce est relue par un admin ;
 * dès qu'une annonce du vendeur a été approuvée, les suivantes passent seules.
 */
import { CONFIG, FORBIDDEN_WORDS } from '../config';
import { dataService } from './dataService';
import { listingService } from './listingService';

const statusLabels = {
  approved: "Eo amin'ny filaharana",
  pending: 'Miandry fanamarinana',
  quarantine: 'Mila fanitsiana',
  hidden: 'Afenina',
  rejected: 'Voarara',
  sold: 'Voavidy'
};

const norm = (v) => String(v || '').trim().toLowerCase();

export const moderationService = {
  statusLabel(status) {
    return statusLabels[status] || statusLabels.approved;
  },

  evaluate(data, user, listings = []) {
    const text = `${data.title || ''} ${data.description || ''}`.toLowerCase();
    const phone = user?.phone || data.phone;
    const mine = listings.filter((l) => String(l.seller?.phone) === String(phone));

    const forbidden = FORBIDDEN_WORDS.filter((word) => text.includes(word.toLowerCase()));
    if (forbidden.length) {
      return { status: 'quarantine', adminAlert: true, reason: 'Misy teny tsy azo ekena ny annonce.', forbidden };
    }

    if (dataService.isBlocked(phone)) {
      return { status: 'rejected', adminAlert: true, reason: 'Voarara ity laharana ity.' };
    }

    if (user?.mainCategory && user.mainCategory !== data.category) {
      return {
        status: 'quarantine', adminAlert: true, requestCategory: true,
        reason: 'Sokajy hafa noho ny sokajinao lehibe: miandry fanamarinana.'
      };
    }

    if (mine.filter((l) => norm(l.title) === norm(data.title)).length >= 2) {
      return { status: 'quarantine', adminAlert: true, reason: 'Annonce miverimberina (spam).' };
    }

    const reports = mine.reduce((sum, l) => sum + (Number(l.reports) || 0), 0);
    if (reports >= CONFIG.autoReportThreshold) {
      return { status: 'quarantine', adminAlert: true, reason: 'Fitarainana telo na mihoatra voaray.' };
    }

    if (!mine.some((l) => l.status === 'approved' || l.status === 'sold')) {
      return { status: 'pending', adminAlert: true, reason: 'Annonce voalohany: miandry fanamarinana.' };
    }

    return { status: 'approved', adminAlert: false, reason: 'Annonce ekena avy hatrany.' };
  },

  /** Seuil de signalements atteint : quarantaine + sanction progressive (1, 2, puis blocage 30 j). */
  applyReportSanction(listing) {
    if (!listing || (Number(listing.reports) || 0) < CONFIG.autoReportThreshold) return null;
    if (listing.status !== 'approved') return null;

    listingService.setStatus(listing.id, 'quarantine');

    const level = Math.min(3, this.sanctionLevel(listing.seller?.id) + 1);
    const sanction = dataService.addSanction({
      userId: listing.seller?.id,
      phone: listing.seller?.phone,
      level,
      reason: `${CONFIG.autoReportThreshold} fitarainana voaray momba ny annonce "${listing.title}".`,
      listingId: listing.id,
      until: level === 3 ? Date.now() + 30 * 24 * 60 * 60 * 1000 : null
    });

    dataService.pushNotification({
      userId: listing.seller?.id, type: 'review',
      title: level === 3 ? 'Voarara ny compte-nao' : 'Annonce mila fanitsiana',
      body: `${CONFIG.autoReportThreshold} fitarainana voaray. Fampitandrehana laharana ${level}.`,
      listingId: listing.id
    });
    dataService.pushNotification({
      userId: 'admin', type: 'report', title: 'Fitarainana telo voaray',
      body: `Annonce "${listing.title}" nesorina tamin'ny filaharana.`, listingId: listing.id
    });
    return sanction;
  },

  sanctionLevel(userId) {
    const levels = dataService.getSanctions().filter((s) => String(s.userId) === String(userId)).map((s) => Number(s.level) || 1);
    return levels.length ? Math.min(3, Math.max(...levels)) : 0;
  }
};
