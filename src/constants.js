export const CATEGORIES = [
  { id: 'legioma', label: 'Legioma sy vokatra' },
  { id: 'trano', label: 'Trano' },
  { id: 'asa', label: 'Asa' },
  { id: 'services', label: 'Services' },
  { id: 'fiara', label: 'Fiara sy moto' },
  { id: 'telephone', label: 'Finday sy entana' },
  { id: 'hafa', label: 'Hafa' }
];

export const CITIES = ['Antananarivo', 'Toamasina', 'Mahajanga', 'Fianarantsoa', 'Toliara', 'Antsiranana'];

export const SAFETY_MESSAGE =
  'Aza mandefa vola mialoha. Mifankahita mivantana, jereo ny entana, vao mandoa.';

export const WHATSAPP_MESSAGE = "Salama, liana amin'ny annonce-nao aho...";

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : 'Hafa';
}

/** 1234567 -> "1 234 567" (sans dépendre de la locale mg-MG, souvent absente). */
export function groupDigits(value) {
  return String(Math.round(Number(value) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

const digitsOf = (value) => String(value).replace(/\D/g, '');

export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return 'Vidiny ifanarakahana';
  if (digitsOf(value) === '' ) return String(value);
  if (Number(digitsOf(value)) === 0) return 'Maimaim-poana';
  return `${groupDigits(digitsOf(value))} Ar`;
}

export function compactPrice(value) {
  if (value === null || value === undefined || value === '') return 'Ifanarakahana';
  const digits = digitsOf(value);
  if (!digits) return String(value);
  const n = Number(digits);
  if (n === 0) return 'Maimaim-poana';
  if (n >= 1000000) {
    const m = n / 1000000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)} M Ar`;
  }
  if (n >= 1000) {
    const k = n / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1).replace(/\.0$/, '')} k Ar`;
  }
  return `${n} Ar`;
}

/** Temps relatif calculé à partir d'un timestamp (remplace les textes figés). */
export function timeAgo(timestamp) {
  const s = Math.max(0, (Date.now() - Number(timestamp || 0)) / 1000);
  if (s < 60) return 'Vao mangana';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} minitra lasa`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ora lasa`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} andro lasa`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo} volana lasa`;
  return `${Math.floor(mo / 12)} taona lasa`;
}

export function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('261')) return digits;
  if (digits.startsWith('0') && digits.length >= 9) return `261${digits.slice(1)}`;
  return digits;
}

export function whatsappUrl(phone, title) {
  const message = `${WHATSAPP_MESSAGE} (${title || 'annonce'})`;
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}

export function callUrl(phone) {
  return `tel:${String(phone || '').replace(/[^0-9+]/g, '')}`;
}
