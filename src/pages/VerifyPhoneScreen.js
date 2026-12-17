import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { authService } from '../services/authService';
import { CATEGORIES, CITIES, categoryLabel } from '../constants';

/** Écran de connexion/inscription par numéro de téléphone (mode simulation). */
export default function VerifyPhoneScreen({ onLogin, onGuest, reason }) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('phone');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [profile, setProfile] = useState({
    location: 'Antananarivo',
    mainCategory: '',
    rulesAccepted: false
  });

  const generatedName = authService.buildSellerName(profile.mainCategory, profile.location);

  async function sendCode(e) {
    e.preventDefault();
    const cleaned = phone.trim();
    if (!cleaned) {
      setError('Ampidiro ny laharana finday');
      return;
    }
    setSending(true);
    setError('');
    try {
      await authService.requestCode(cleaned);
      setStep('code');
    } catch (err) {
      setError(err.message || 'Nisy olana rehefa nandefa code');
    } finally {
      setSending(false);
    }
  }

  async function verifyCode(e) {
    e.preventDefault();
    if (!code.trim() || code.length !== 6) {
      setError('Ampidiro code 6 isa');
      return;
    }
    setVerifying(true);
    setError('');
    try {
      const cleaned = phone.trim();
      const existing = Boolean(authService.getExistingUser(cleaned));
      const userData = await authService.verifyCode(cleaned, code.trim());
      if (existing || userData.role === 'admin') {
        onLogin(userData);
        return;
      }
      // Nouveau compte : on demande les informations avant de l'enregistrer.
      setPendingUser({ ...userData, verified: true });
      setStep('profile');
    } catch (err) {
      setError(err.message || 'Code tsy marina');
    } finally {
      setVerifying(false);
    }
  }

  function createAccount(e) {
    e.preventDefault();
    if (!profile.mainCategory) {
      setError('Mifidiana sokajy lehibe.');
      return;
    }
    if (!profile.rulesAccepted) {
      setError('Manaiky ny fitsipika vao afaka mamorona compte.');
      return;
    }
    onLogin({
      ...pendingUser,
      name: generatedName,
      location: profile.location,
      mainCategory: profile.mainCategory,
      rulesAccepted: true,
      verified: true
    });
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <img src="/logo_officiel.png" alt="TSENA MADA" />
          <h1>TSENA MADA</h1>
          <p>Mivarotra sy mametraka annonce eto Madagasikara</p>
        </div>

        {reason && <div className="auth-reason">{reason}</div>}
        {error && step === 'profile' && <p className="auth-error">{error}</p>}

        {step === 'phone' && (
          <form onSubmit={sendCode} className="auth-form">
            <label className="auth-label" htmlFor="phone">Laharana finday</label>
            <input
              id="phone"
              className="auth-input"
              type="tel"
              inputMode="tel"
              placeholder="034 00 000 00"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <p className="auth-hint">Handefa code fanamarinana SMS izahay.</p>
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="auth-primary" disabled={sending}>
              {sending ? 'Mandefa...' : 'Mahazo code'}
            </button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={verifyCode} className="auth-form">
            <label className="auth-label" htmlFor="code">Code fanamarinana</label>
            <p className="auth-hint">Ampidiro ny code 6 isa nalefa tamin'ny {phone}</p>
            <input
              id="code"
              className="auth-input auth-code-input"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
            <p className="auth-hint">Fitsapana: ampidiro isa 6, ohatra 123456.</p>
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="auth-primary" disabled={verifying}>
              {verifying ? 'Manamarina...' : 'Hiditra'}
            </button>
            <button
              type="button"
              className="auth-link"
              onClick={() => { setStep('phone'); setCode(''); setError(''); }}
            >
              Hanova laharana
            </button>
          </form>
        )}

        {step === 'profile' && (
          <form onSubmit={createAccount} className="auth-form">
            <h2 className="auth-section-title">Fisoratana anarana</h2>
            <p className="auth-hint">Efa voamarina ny laharanao. Fenoy ireto vao afaka mamoaka annonce.</p>

            <div className="generated-name">
              <span>Anaranao ao amin'ny TSENA MADA</span>
              <strong>{generatedName}</strong>
              <small>Hoforonina araka ny sokajy sy ny tanànanao.</small>
            </div>

            <label className="auth-label" htmlFor="profile-city">Tanàna</label>
            <select
              id="profile-city"
              className="auth-input"
              value={profile.location}
              onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
            >
              {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>

            <label className="auth-label" htmlFor="profile-category">Sokajy lehibe</label>
            <select
              id="profile-category"
              className="auth-input"
              value={profile.mainCategory}
              onChange={(e) => setProfile((p) => ({ ...p, mainCategory: e.target.value }))}
            >
              <option value="">Mifidiana sokajy</option>
              {CATEGORIES.map((cat) => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
            </select>
            <p className="auth-hint">
              Sokajinao lehibe: {profile.mainCategory ? categoryLabel(profile.mainCategory) : 'mbola tsy voafidy'}.
              Hanova azy amin'ny fangatahana amin'ny mpitantana any aoriana.
            </p>

            <label className="rules-check auth-rules">
              <input
                type="checkbox"
                checked={profile.rulesAccepted}
                onChange={(e) => setProfile((p) => ({ ...p, rulesAccepted: e.target.checked }))}
              />
              Manaiky ny fitsipika fampiasana aho
            </label>

            <button type="submit" className="auth-primary">Mamorona compte</button>
          </form>
        )}

        {onGuest && (
          <button type="button" className="auth-guest" onClick={onGuest}>
            <ShieldCheck size={16} /> Mijery annonce fotsiny
          </button>
        )}
      </div>
    </div>
  );
}
