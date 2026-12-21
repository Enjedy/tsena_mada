/**
 * Service d'authentification Supabase (email + mot de passe).
 */
import { supabase, requireSupabase, supabaseConfigured } from '../lib/supabase';

export const authService = {
  supabaseConfigured,

  buildAvatar(name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Mpampiasa')}&background=1877f2&color=fff&bold=true`;
  },

  async signUp({ name, phone, email, password, city }) {
    const sb = requireSupabase();
    const avatar = this.buildAvatar(name);
    const { data, error } = await sb.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { name: name.trim(), phone: phone.trim(), city: city || 'Antananarivo', avatar }
      }
    });
    if (error) throw error;

    // S'assurer que le profil existe / est à jour (le trigger le crée aussi)
    const user = data.user;
    if (user) {
      const profile = {
        id: user.id,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city: city || 'Antananarivo',
        avatar,
        updated_at: new Date().toISOString()
      };
      await sb.from('profiles').upsert(profile, { onConflict: 'id' });
    }
    return data;
  },

  async signIn(email, password) {
    const sb = requireSupabase();
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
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
