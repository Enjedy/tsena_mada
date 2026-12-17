import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera, Check, ChevronLeft, ChevronRight, X, ImagePlus, ShieldCheck
} from 'lucide-react';
import { listingService } from '../services/listingService';
import { moderationService } from '../services/moderationService';
import { dataService } from '../services/dataService';
import { CATEGORIES, CITIES, SAFETY_MESSAGE, categoryLabel } from '../constants';
import { CONFIG, PREMIUM_PLANS } from '../config';

const MAX_IMAGES = CONFIG.maxImages;
const MAX_SIZE = CONFIG.maxImageSize;

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Tsy afaka mamaky ny sary.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Sary tsy mety.'));
      img.onload = () => {
        const scale = Math.min(1, MAX_SIZE / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', CONFIG.imageQuality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const emptyForm = {
  images: [], title: '', category: '', price: '', location: '', description: '', phone: ''
};

export default function CreateListingPage({ user }) {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ ...emptyForm, phone: user?.phone || '', category: user?.mainCategory || '' });
  const [plan, setPlan] = useState('free');
  const [paymentMethod, setPaymentMethod] = useState(CONFIG.paymentMethods[0]);
  const [rulesAccepted, setRulesAccepted] = useState(Boolean(user?.rulesAccepted));
  const [categoryAsked, setCategoryAsked] = useState(false);
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const settings = dataService.getSettings();
  const freePremium = settings.freePremiumFirstMonth && plan !== 'free';
  const selectedPlan = PREMIUM_PLANS.find((p) => p.id === plan);
  const allowedCategories = user?.mainCategory ? CATEGORIES.filter((c) => c.id === user.mainCategory) : CATEGORIES;
  const todayCount = listingService.getAllListings().filter((l) =>
    String(l.seller?.phone) === String(user?.phone) && (Date.now() - (l.createdAt || 0)) < 24 * 60 * 60 * 1000
  ).length;

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const available = MAX_IMAGES - form.images.length;
    if (available <= 0) {
      setErrors((err) => ({ ...err, images: 'Sary 5 no ambony indrindra.' }));
      return;
    }
    setProcessing(true);
    try {
      const compressed = await Promise.all(files.slice(0, available).map(compressImage));
      setForm((f) => ({ ...f, images: [...f.images, ...compressed] }));
      setErrors((err) => ({ ...err, images: '' }));
    } catch (err) {
      setErrors((err2) => ({ ...err2, images: err.message || 'Tsy afaka manampy sary.' }));
    } finally {
      setProcessing(false);
      e.target.value = '';
    }
  }

  function removeImage(index) {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== index) }));
  }

  function validateStep(target) {
    const next = {};
    if (target >= 1 && form.images.length === 0) next.images = 'Mila sary iray farafahakeliny.';
    if (target >= 2) {
      if (!form.title.trim()) next.title = 'Ampidiro ny lohateny.';
      if (!form.category) next.category = 'Mifidiana sokajy.';
      if (form.price === '' || Number(form.price) < 0) next.price = 'Ampidiro ny vidiny (0 raha maimaim-poana).';
      if (!form.location.trim()) next.location = 'Ampidiro ny tanàna.';
      if (!form.description.trim()) next.description = 'Manorata famaritana fohy.';
      if (!rulesAccepted) next.rules = 'Manaiky ny fitsipika vao afaka mamoaka annonce.';
      if (todayCount >= CONFIG.maxListingsPerDay) next.limit = 'Trahinana ny isan\'ny annonce azo apetraka androany.';
    }
    if (target >= 3) {
      if (!form.phone.trim()) next.phone = 'Ampidiro ny laharana finday.';
      else if (form.phone.replace(/\D/g, '').length < 9) next.phone = 'Laharana finday tsy mety.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function nextStep() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(3, s + 1));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateStep(3)) return;
    setSubmitting(true);
    try {
      if (rulesAccepted && user?.id) dataService.saveUser({ ...user, rulesAccepted: true });

      const verdict = moderationService.evaluate({ ...form, phone: form.phone }, user, listingService.getAllListings());
      if (verdict.requestCategory) {
        dataService.createRequest({
          type: 'category', userId: user?.id, title: 'Fiovana sokajy',
          body: `Mangataka sokajy ${categoryLabel(form.category)}.`, listingTitle: form.title
        });
      }

      const created = await listingService.createListing({
        ...form,
        status: verdict.status,
        name: user?.name,
        avatar: user?.avatar
      }, user?.phone);

      if (plan !== 'free') {
        const payment = dataService.createPayment({
          userId: user?.id,
          type: 'premium',
          plan,
          listingId: created.id,
          amount: freePremium ? 0 : selectedPlan?.price || CONFIG.premium.min,
          method: paymentMethod,
          status: freePremium ? 'confirmed' : 'pending'
        });
        if (freePremium) {
          listingService.activatePremium(created.id, plan, CONFIG.premium.days);
        } else {
          dataService.pushNotification({
            userId: 'admin', type: 'payment', title: 'Fandoavana premium',
            body: `${user?.name} nanefa ${payment.amount} Ar tamin'ny ${payment.method}.`
          });
        }
      }

      if (verdict.adminAlert) {
        dataService.pushNotification({
          userId: 'admin', type: 'review', title: 'Annonce mila fanamarinana',
          body: `${created.title} — ${verdict.reason}`, listingId: created.id
        });
      }
      dataService.pushNotification({
        userId: user?.id, type: 'published', title: 'Annonce voaray',
        body: verdict.status === 'approved'
          ? 'Eo amin\'ny filaharana ny annonce-nao.'
          : `Miandry fanamarinana ny annonce-nao: ${verdict.reason}`,
        listingId: created.id
      });

      navigate(`/listing/${created.id}`);
    } catch (err) {
      setErrors({ submit: err.message || 'Nisy olana rehefa namoaka ny annonce.' });
    } finally {
      setSubmitting(false);
    }
  }

  const steps = [
    { n: 1, label: 'Sary' }, { n: 2, label: 'Antsipiriany' }, { n: 3, label: 'Finday' }
  ];

  return (
    <div className="create-page">
      <header className="page-header">
        <button type="button" className="icon-btn" onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}>
          <ChevronLeft size={22} />
        </button>
        <h1>Mamoaka annonce</h1>
        <span className="step-counter">{step}/3</span>
      </header>

      <div className="desktop-layout create-layout">
        <aside className="desktop-sidebar">
          <div className="sidebar-card">
            <h3>Dingana</h3>
            {steps.map((s) => (
              <div key={s.n} className={`sidebar-link step-link ${step === s.n ? 'active' : ''} ${step > s.n ? 'done' : ''}`}>
                <span className="step-dot small">{step > s.n ? <Check size={13} /> : s.n}</span>
                {s.label}
              </div>
            ))}
          </div>
          <div className="sidebar-card safety-card">
            <ShieldCheck size={18} />
            <p>{SAFETY_MESSAGE}</p>
          </div>
        </aside>

        <main className="desktop-main">
          <div className="steps-bar mobile-steps">
            {steps.map((s) => (
              <div key={s.n} className={`step-item ${step === s.n ? 'current' : ''} ${step > s.n ? 'done' : ''}`}>
                <span className="step-dot">{step > s.n ? <Check size={14} /> : s.n}</span>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          <form className="create-form" onSubmit={handleSubmit}>
            {step === 1 && (
              <section className="form-card">
                <h2><Camera size={20} /> Sary (1 hatramin'ny 5)</h2>
                <p className="form-hint">Hapetaka ny sary ao amin'ny finday vao alefa.</p>
                <button
                  type="button"
                  className="upload-zone"
                  onClick={() => fileRef.current?.click()}
                  disabled={processing || form.images.length >= MAX_IMAGES}
                >
                  <ImagePlus size={34} />
                  <strong>{processing ? 'Mikarakara sary...' : 'Manampy sary'}</strong>
                  <span>{form.images.length}/{MAX_IMAGES} sary</span>
                </button>
                <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={handleFiles} />
                {errors.images && <p className="field-error">{errors.images}</p>}
                {form.images.length > 0 && (
                  <div className="image-preview-grid">
                    {form.images.map((src, i) => (
                      <div key={`${src.slice(0, 30)}-${i}`} className="image-preview">
                        <img src={src} alt={`Aperçu ${i + 1}`} />
                        {i === 0 && <span className="cover-tag">Sary lehibe</span>}
                        <button type="button" onClick={() => removeImage(i)} aria-label="Fafana"><X size={16} /></button>
                      </div>
                    ))}
                  </div>
                )}
                <button type="button" className="primary-btn" onClick={nextStep} disabled={!form.images.length || processing}>
                  Tohy <ChevronRight size={18} />
                </button>
              </section>
            )}

            {step === 2 && (
              <section className="form-card">
                <h2>Antsipirian'ny annonce</h2>
                <div className="form-grid">
                  <label className="field full">
                    <span>Lohateny</span>
                    <input value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="Ohatra: Moto Yamaha 125cc" />
                    {errors.title && <small className="field-error">{errors.title}</small>}
                  </label>
                  <label className="field">
                    <span>Sokajy</span>
                    <select value={form.category} onChange={(e) => setField('category', e.target.value)}>
                      <option value="">Mifidiana sokajy</option>
                      {allowedCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                    {errors.category && <small className="field-error">{errors.category}</small>}
                  </label>
                  {user?.mainCategory && (
                    <div className="field full">
                      <p className="form-hint">Sokajinao lehibe: {categoryLabel(user.mainCategory)}. Mila fahazoan-dalana vao manova.</p>
                      <button
                        type="button"
                        className="text-btn"
                        disabled={categoryAsked}
                        onClick={() => {
                          dataService.createRequest({ type: 'category', userId: user.id, title: 'Fiovana sokajy', body: 'Mangataka fiovana sokajy lehibe.' });
                          setCategoryAsked(true);
                        }}
                      >
                        {categoryAsked ? 'Efa nalefa ny fangatahana' : 'Mangataka fiovana sokajy'}
                      </button>
                    </div>
                  )}
                  <label className="field">
                    <span>Tanàna</span>
                    <select value={form.location} onChange={(e) => setField('location', e.target.value)}>
                      <option value="">Mifidiana tanàna</option>
                      {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                    </select>
                    {errors.location && <small className="field-error">{errors.location}</small>}
                  </label>
                  <label className="field">
                    <span>Vidiny (Ariary)</span>
                    <input type="number" min="0" value={form.price} onChange={(e) => setField('price', e.target.value)} placeholder="0" />
                    {errors.price && <small className="field-error">{errors.price}</small>}
                  </label>
                  <label className="field full">
                    <span>Famaritana fohy</span>
                    <textarea rows={4} value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Farito ny toetry ny entana..." />
                    {errors.description && <small className="field-error">{errors.description}</small>}
                  </label>
                </div>

                <div className="plan-options">
                  <button type="button" className={`plan-card ${plan === 'free' ? 'selected' : ''}`} onClick={() => setPlan('free')}>
                    <strong>Maimaim-poana</strong>
                    <span>Haseho ao amin'ny filaharana mahazatra</span>
                  </button>
                  {PREMIUM_PLANS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`plan-card premium ${plan === option.id ? 'selected' : ''}`}
                      onClick={() => setPlan(option.id)}
                    >
                      <strong>{option.label}</strong>
                      <span>{option.price.toLocaleString('mg-MG').replace(/,/g, ' ')} Ar / 7 andro</span>
                    </button>
                  ))}
                </div>

                <div className="rules-box">
                  <h3>Fitsipika fampiasana</h3>
                  <ul>
                    <li>Sary sy vidiny tena izy.</li>
                    <li>Tsy mivarotra zavatra tsy ara-dalàna.</li>
                    <li>Mamaly mpividy ao anatin'ny 24 ora.</li>
                    <li>Manaiky sazy raha mandika fitsipika.</li>
                  </ul>
                  <label className="rules-check">
                    <input type="checkbox" checked={rulesAccepted} onChange={(e) => { setRulesAccepted(e.target.checked); setErrors((er) => ({ ...er, rules: '' })); }} />
                    Manaiky ny fitsipika aho
                  </label>
                  {errors.rules && <p className="field-error">{errors.rules}</p>}
                  {errors.limit && <p className="field-error">{errors.limit}</p>}
                </div>

                <div className="form-actions">
                  <button type="button" className="secondary-btn" onClick={() => setStep(1)}><ChevronLeft size={18} /> Miverina</button>
                  <button type="button" className="primary-btn" onClick={nextStep}>Tohy <ChevronRight size={18} /></button>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="form-card">
                <h2>Laharana finday sy famoahana</h2>
                <label className="field">
                  <span>Laharana finday</span>
                  <input type="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="+261 34 00 000 00" />
                  {errors.phone && <small className="field-error">{errors.phone}</small>}
                </label>

                {plan !== 'free' && (
                  <div className="payment-box">
                    <h3>Fandoavana {selectedPlan?.label}</h3>
                    <p>Alefaso {freePremium ? 'tsy misy vola (premium maimaim-poana)' : `${selectedPlan?.price.toLocaleString('mg-MG').replace(/,/g, ' ')} Ar`} amin'ny:</p>
                    <div className="payment-methods">
                      {CONFIG.paymentMethods.map((method) => (
                        <button key={method} type="button" className={`category-chip ${paymentMethod === method ? 'selected' : ''}`} onClick={() => setPaymentMethod(method)}>
                          {method}
                        </button>
                      ))}
                    </div>
                    <p className="form-hint">Hamarino amin'ny mpitantana ny fandoavana vao miakatra ny annonce.</p>
                  </div>
                )}

                <div className="warning-box"><ShieldCheck size={16} /> {SAFETY_MESSAGE}</div>
                <div className="summary-box">
                  <img src={form.images[0]} alt="Aperçu de l'annonce" />
                  <div>
                    <p><strong>{form.title}</strong></p>
                    <p>{form.location} - {categoryLabel(form.category)}</p>
                    <p>{Number(form.price).toLocaleString('mg-MG').replace(/,/g, ' ')} Ar - {plan === 'free' ? 'Maimaim-poana' : selectedPlan?.label}</p>
                  </div>
                </div>
                {errors.submit && <p className="field-error">{errors.submit}</p>}
                <div className="form-actions">
                  <button type="button" className="secondary-btn" onClick={() => setStep(2)}><ChevronLeft size={18} /> Miverina</button>
                  <button type="submit" className="primary-btn" disabled={submitting}>
                    {submitting ? 'Mamoaka...' : 'Mamoaka annonce'}
                  </button>
                </div>
              </section>
            )}
          </form>
        </main>
      </div>
    </div>
  );
}

