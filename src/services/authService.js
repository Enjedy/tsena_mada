/**
 * Authentification Supabase (téléphone + mot de passe).
 * Le numéro est converti en email interne (pas d'email visible, pas de SMS).
 * Ex: 0341234567 -> 261341234567@users.tsena-mada.app
 */
import { supabase, requireSupabase, supabaseConfigured } from '../lib/supabase';
import { normalizePhone } from '../constants';

const INTERNAL_EMAIL_DOMAIN = 'users.tsena-mada.app';

export function phoneToInternalEmail(phone) {
  const normalized = normalizePhone(phone);
  if (!normalized || normalized.length < 8) {
    throw new Error('Laharana finday tsy marina.');
  }
  return `${normalized}@${INTERNAL_EMAIL_DOMAIN}`;
}

export const authService = {
  supabaseConfigured,

  buildAvatar(name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Mpampiasa')}&background=1877f2&color=fff&bold=true`;
  },

  async signUp({ name, phone, password, city }) {
    const sb = requireSupabase();
    const cleanPhone = String(phone || '').trim();
    const email = phoneToInternalEmail(cleanPhone);
    const avatar = this.buildAvatar(name);

    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: { name: name.trim(), phone: cleanPhone, city: city || 'Antananarivo', avatar }
      }
    });
    if (error) throw error;

    const user = data.user;
    if (user) {
      const profile = {
        id: user.id,
        name: name.trim(),
        phone: cleanPhone,
        email, // email interne (pas affiché)
        city: city || 'Antananarivo',
        avatar,
        updated_at: new Date().toISOString()
      };
      await sb.from('profiles').upsert(profile, { onConflict: 'id' });
    }
    return data;
  },

  async signIn(phone, password) {
    const sb = requireSupabase();
    const email = phoneToInternalEmail(phone);
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const sb = requireSupabase();
    const { error } = await sb.auth.signOut();
    if (error) throw error;
  },

  async getSession() {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  async getUser() {
    if (!supabase) return null;
    const { data } = await supabase.auth.getUser();
    return data.user || null;
  },

  onAuthChange(callback) {
    if (!supabase) return { data: { subscription: { unsubscribe() {} } } };
    return supabase.auth.onAuthStateChange(callback);
  },

  async getProfile(userId) {
    const sb = requireSupabase();
    const { data, error } = await sb.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) throw error;
    return data;
  },

  async upsertProfile(profile) {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('profiles')
      .upsert({ ...profile, updated_at: new Date().toISOString() }, { onConflict: 'id' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateProfile(userId, patch) {
    const sb = requireSupabase();
    const payload = { ...patch, updated_at: new Date().toISOString() };
    if (patch.name) payload.avatar = this.buildAvatar(patch.name);
    const { data, error } = await sb.from('profiles').update(payload).eq('id', userId).select().single();
    if (error) throw error;
    return data;
  }
};
