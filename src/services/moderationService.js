/**
 * Modération automatique (simulation locale).
 * Décide si une annonce est publiée directement, mise en attente ou mise en quarantaine.
 * Les décisions sont visibles dans l'administration à l'étape suivante.
 */
import { CONFIG, FORBIDDEN_WORDS } from '../config';
import { dataService } from './dataService';
import { listingService } from './listingService';

const statusLabels = {
  approved: 'Eo amin\'ny filaharana',
  pending: 'Miandry fanamarinana',
  quarantine: 'Mila fanitsiana',
  hidden: 'Afenina',
  rejected: 'Voarara'
};

export const moderationService = {
  statusLabel(status) {
    return statusLabels[status] || statusLabels.approved;
  },

  evaluate(data, user, listings = []) {
    const text = `${data.title || ''} ${data.description || ''}`.toLowerCase();
    const phone = data.phone || user?.phone;

    const forbidden = FORBIDDEN_WORDS.filter((word) => text.includes(word.toLowerCase()));
    if (forbidden.length) {
      return { status: 'quarantine', adminAlert: true, reason: 'Misy teny tsy azo ekena ny annonce.', forbidden };
    }

    if (dataService.isBlocked(phone)) {
      return { status: 'rejected', adminAlert: true, reason: 'Voarara ity laharana ity.' };
    }

    if (user?.mainCategory && user.mainCategory !== data.category) {
      return {
        status: 'quarantine',
        adminAlert: true,
        requestCategory: true,
        reason: 'Sokajy hafa noho ny sokajinao lehibe: miandry fanamarinana.'
      };
    }

    const duplicates = listings.filter(
      (l) =>
        String(l.title || '').trim().toLowerCase() === String(data.title || '').trim().toLowerCase() &&
        String(l.seller?.phone) === String(phone)
    );
    if (duplicates.length >= 2) {
      return { status: 'quarantine', adminAlert: true, reason: 'Annonce miverimberina (spam).' };
    }

    const sellerReports = listings
      .filter((l) => String(l.seller?.phone) === String(phone))
      .reduce((sum, l) => sum + (Number(l.reports) || 0), 0);
    if (sellerReports >= CONFIG.autoReportThreshold) {
      return { status: 'quarantine', adminAlert: true, reason: 'Fitarainana telo na mihoatra voaray.' };
    }

    const myListings = listings.filter((l) => String(l.seller?.phone) === String(phone));
    const goodReviews = user?.id ? dataService.getReviews(user.id).filter((r) => r.rating >= 4).length : 0;
    if (myListings.length === 0 && goodReviews < CONFIG.firstListingReviewsRequired) {
      return { status: 'pending', adminAlert: true, reason: 'Annonce voalohany: miandry fanamarinana.' };
    }

    return { status: 'approved', adminAlert: false, reason: 'Annonce ekena avy hatrany.' };
  },

  /** Trois signalements sur la même annonce : mise en quarantaine et sanction du vendeur. */
  applyReportSanction(listing) {
    if (!listing || (Number(listing.reports) || 0) < CONFIG.autoReportThreshold) return null;
    if (listing.status !== 'approved') return null;

    listingService.setStatus(listing.id, 'quarantine');

    const previous = this.sanctionLevel(listing.seller?.id);
    const level = Math.min(3, previous + 1);
    const sanction = dataService.addSanction({
      userId: listing.seller?.id,
      phone: listing.seller?.phone,
      level,
      reason: `${CONFIG.autoReportThreshold} fitarainana voaray momba ny annonce "${listing.title}".`,
      listingId: listing.id,
      until: level === 3 ? Date.now() + 30 * 24 * 60 * 60 * 1000 : null
    });

    dataService.pushNotification({
      userId: listing.seller?.id,
      type: 'review',
      title: level === 3 ? 'Voarara ny compte-nao' : 'Annonce mila fanitsiana',
      body: `${CONFIG.autoReportThreshold} fitarainana voaray. Fampitandrehana laharana ${level}.`,
      listingId: listing.id
    });
    dataService.pushNotification({
      userId: 'admin',
      type: 'report',
      title: 'Fitarainana telo voaray',
      body: `Annonce "${listing.title}" nesorina tamin'ny filaharana.`,
      listingId: listing.id
    });
    return sanction;
  },

  sanctionLevel(userId) {
    const sanctions = dataService.getSanctions().filter((s) => String(s.userId) === String(userId));
    return sanctions.length ? Math.min(3, Math.max(...sanctions.map((s) => Number(s.level) || 1))) : 0;
  }
};
