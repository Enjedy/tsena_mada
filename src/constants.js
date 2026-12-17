export const CATEGORIES = [
  { id: 'legioma', label: 'Legioma sy vokatra' },
  { id: 'trano', label: 'Trano' },
  { id: 'asa', label: 'Asa' },
  { id: 'services', label: 'Services' },
  { id: 'fiara', label: 'Fiara sy moto' },
  { id: 'telephone', label: 'Finday sy entana' },
  { id: 'hafa', label: 'Hafa' }
];

export const CITIES = [
  'Antananarivo',
  'Toamasina',
  'Mahajanga',
  'Fianarantsoa',
  'Toliara',
  'Antsiranana'
];

export const SAFETY_MESSAGE =
  'Aza mandefa vola mialoha. Mifankahita mivantana, jereo ny entana, vao mandoa.';

export const WHATSAPP_MESSAGE =
  "Salama, liana amin'ny annonce-nao aho...";

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : 'Hafa';
}

export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return 'Vidiny ifanarakahana';
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return String(value);
  return `${Number(digits).toLocaleString('mg-MG').replace(/,/g, ' ')} Ar`;
}

export function compactPrice(value) {
  if (value === null || value === undefined || value === '') return 'Maimaim-poana';
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return String(value);
  const n = Number(digits);
  if (n >= 1000000) {
    const millions = n / 1000000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)} M Ar`;
  }
  if (n >= 1000) {
    const thousands = n / 1000;
    return `${Number.isInteger(thousands) ? thousands : thousands.toFixed(1).replace(/\.0$/, '')} k Ar`;
  }
  return `${n} Ar`;
}

export function normalizePhone(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('261')) return digits;
  if (digits.startsWith('0') && digits.length >= 9) return `261${digits.slice(1)}`;
  return digits;
}

export function whatsappUrl(phone, title) {
  const number = normalizePhone(phone);
  const message = `${WHATSAPP_MESSAGE} (${title || 'annonce'})`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function callUrl(phone) {
  return `tel:${String(phone || '').replace(/[^0-9+]/g, '')}`;
}
