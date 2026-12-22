import { useState } from 'react';
import { ShieldCheck, LogIn, UserPlus } from 'lucide-react';
import { authService } from '../services/authService';
import { CITIES } from '../constants';

export default function VerifyPhoneScreen({ onAuth, onGuest, reason }) {
  const [mode, setMode] = useState('login'); // login | signup
  const [form, setForm] = useState({
    name: '',
    phone: '',
    password: '',
    city: 'Antananarivo'
  });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (!authService.supabaseConfigured) {
        throw new Error("Supabase tsy voa-configure. Ampidiro ny REACT_APP_SUPABASE_URL sy REACT_APP_SUPABASE_ANON_KEY ao amin'ny .env.local.");
      }
      if (mode === 'signup') {
        if (!form.name.trim()) throw new Error('Ampidiro ny anarana.');
        if (!form.phone.trim()) throw new Error('Ampidiro ny laharana finday.');
        if (form.password.length < 6) throw new Error('Ny tenimiafina dia tokony 6 litera farafahakeliny.');
        const { data } = await authService.signUp(form);
        if (data?.session) {
          await onAuth?.(data.user);
        } else {
          // Raha mbola ON ny "Confirm email" ao amin'ny Supabase, tsy hisy session.
          setInfo("Vita ny fisoratana anarana. Raha tsy afaka miditra ianao, jereo ao amin'ny Supabase fa 'Confirm email' dia OFF.");
          setMode('login');
        }
      } else {
        if (!form.phone.trim()) throw new Error('Ampidiro ny laharana finday.');
        if (!form.password) throw new Error('Ampidiro ny tenimiafina.');
        const { data } = await authService.signIn(form.phone, form.password);
        await onAuth?.(data.user);
      }
    } catch (err) {
      const msg = err?.message || 'Nisy olana.';
      // Message plus clair si "Confirm email" mbola ON
      if (/email not confirmed/i.test(msg)) {
        setError("Tsy mbola voamarina ny kaonty. Ao amin'ny Supabase: Authentication > Providers > Email > vonoy ny 'Confirm email'.");
      } else if (/invalid login credentials/i.test(msg)) {
        setError('Laharana finday na tenimiafina diso.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <img src="/logo_officiel.png" alt="TSENA MADA" />
          <h1>TSENA MADA</h1>
          <p>Mivarotra sy mividy eto Madagasikara</p>
        </div>

        {reason && <div className="auth-reason">{reason}</div>}
        {error && <p className="auth-error">{error}</p>}
        {info && <p className="auth-hint" style={{ color: 'var(--ok)', fontWeight: 600 }}>{info}</p>}

        <div className="profile-tabs" style={{ marginBottom: 4 }}>
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); setInfo(''); }}>
            <LogIn size={15} /> Hiditra
          </button>
          <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(''); setInfo(''); }}>
            <UserPlus size={15} /> Hisoratra
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <>
              <label className="auth-label" htmlFor="name">Anarana</label>
              <input id="name" className="auth-input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ohatra: Rabe Jean" />
            </>
          )}

          <label className="auth-label" htmlFor="phone">Laharana finday</label>
          <input id="phone" className="auth-input" type="tel" inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="034 12 345 67" autoComplete="tel" />

          {mode === 'signup' && (
            <>
              <label className="auth-label" htmlFor="city">Tanàna</label>
              <select id="city" className="auth-input" value={form.city} onChange={(e) => set('city', e.target.value)}>
                {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </>
          )}

          <label className="auth-label" htmlFor="password">Tenimiafina</label>
          <input id="password" className="auth-input" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Farafahakeliny 6 litera" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />

          <button type="submit" className="auth-primary" disabled={loading}>
            {loading ? 'Mahandrasa...' : mode === 'signup' ? 'Hamorona kaonty' : 'Hiditra'}
          </button>
        </form>

        <p className="auth-hint" style={{ marginTop: 8, fontSize: '.78rem' }}>
          Maimaim-poana. Ny laharanao sy tenimiafina ihany no ampiasaina (tsy misy SMS).
        </p>

        {onGuest && (
          <button type="button" className="auth-guest" onClick={onGuest}>
            <ShieldCheck size={16} /> Hijery annonce fotsiny
          </button>
        )}
      </div>
    </div>
  );
}
