/**
 * Service annonces/produits via Supabase (PostgreSQL + Storage).
 * Aucune donnée en dur / pas de localStorage comme base.
 */
import { supabase, requireSupabase } from '../lib/supabase';
import { timeAgo } from '../constants';

const BUCKET = 'listing-images';

function mapListing(row) {
  if (!row) return null;
  const profile = row.profiles || row.profile || {};
  const images = Array.isArray(row.images) && row.images.length
    ? row.images
    : (row.image_url ? [row.image_url] : ['https://via.placeholder.com/800x600?text=TSENA+MADA']);
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title || '',
    description: row.description || '',
    price: row.price === null || row.price === undefined ? null : Number(row.price),
    negotiable: Boolean(row.negotiable),
    location: row.city || row.location || '',
    city: row.city || row.location || '',
    category: row.category || 'hafa',
    images,
    image_url: row.image_url || images[0] || null,
    phone: row.phone || profile.phone || '',
    status: row.status || 'approved',
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
    time: timeAgo(row.created_at || Date.now()),
    isPremium: false,
    likes: 0,
    views: 0,
    commentsData: [],
    seller: {
      id: row.user_id,
      name: profile.name || 'Mpampiasa',
      phone: row.phone || profile.phone || '',
      avatar: profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name || 'M')}&background=1877f2&color=fff`,
      location: profile.city || '',
      rating: 5,
      reviews: 0,
      verified: true
    }
  };
}

async function uploadImage(file, userId) {
  const sb = requireSupabase();
  const ext = (file.name || 'jpg').split('.').pop() || 'jpg';
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { upsert: false, cacheControl: '3600' });
  if (error) throw error;
  const { data } = sb.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export const listingService = {
  async getListings({ q = '', category = '', city = '' } = {}) {
    const sb = requireSupabase();
    let query = sb
      .from('listings')
      .select('*, profiles:profiles(id,name,phone,city,avatar)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (category && category !== 'all') query = query.eq('category', category);
    if (city) query = query.eq('city', city);
    if (q) {
      const like = `%${q}%`;
      query = query.or(`title.ilike.${like},description.ilike.${like},city.ilike.${like}`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(mapListing);
  },

  async getFeaturedListings() {
    const items = await this.getListings();
    return items;
  },

  async getListingById(id) {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('listings')
      .select('*, profiles:profiles(id,name,phone,city,avatar)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return mapListing(data);
  },

  async getMyListings(userId) {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('listings')
      .select('*, profiles:profiles(id,name,phone,city,avatar)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapListing);
  },

  async getListingsBySeller(sellerId) {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('listings')
      .select('*, profiles:profiles(id,name,phone,city,avatar)')
      .eq('user_id', sellerId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapListing);
  },

  async getSeller(sellerId) {
    const sb = requireSupabase();
    const { data, error } = await sb.from('profiles').select('*').eq('id', sellerId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      name: data.name || 'Mpampiasa',
      phone: data.phone || '',
      avatar: data.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || 'M')}&background=1877f2&color=fff`,
      location: data.city || '',
      city: data.city || '',
      rating: 5,
      reviews: 0,
      verified: true
    };
  },

  async createListing(form, user) {
    const sb = requireSupabase();
    let imageUrl = null;
    const images = [];

    if (form.imageFile) {
      imageUrl = await uploadImage(form.imageFile, user.id);
      images.push(imageUrl);
    } else if (Array.isArray(form.images) && form.images.length) {
      // support URLs déjà prêtes
      images.push(...form.images);
      imageUrl = images[0] || null;
    }

    const payload = {
      user_id: user.id,
      title: (form.title || '').trim(),
      description: (form.description || '').trim(),
      price: form.negotiable ? 0 : (Number(form.price) || 0),
      negotiable: Boolean(form.negotiable),
      city: form.location || form.city || '',
      category: form.category || 'hafa',
      image_url: imageUrl,
      images,
      phone: form.phone || user.phone || '',
      status: 'approved'
    };

    const { data, error } = await sb
      .from('listings')
      .insert(payload)
      .select('*, profiles:profiles(id,name,phone,city,avatar)')
      .single();
    if (error) throw error;
    return mapListing(data);
  },

  async updateListing(id, form, user) {
    const sb = requireSupabase();
    const payload = {
      title: (form.title || '').trim(),
      description: (form.description || '').trim(),
      price: form.negotiable ? 0 : (Number(form.price) || 0),
      negotiable: Boolean(form.negotiable),
      city: form.location || form.city || '',
      category: form.category || 'hafa',
      phone: form.phone || user.phone || '',
      updated_at: new Date().toISOString()
    };

    if (form.imageFile) {
      const imageUrl = await uploadImage(form.imageFile, user.id);
      payload.image_url = imageUrl;
      payload.images = [imageUrl];
    }

    const { data, error } = await sb
      .from('listings')
      .update(payload)
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*, profiles:profiles(id,name,phone,city,avatar)')
      .single();
    if (error) throw error;
    return mapListing(data);
  },

  async deleteListing(id, userId) {
    const sb = requireSupabase();
    const { error } = await sb.from('listings').delete().eq('id', id).eq('user_id', userId);
    if (error) throw error;
    return true;
  }
};
