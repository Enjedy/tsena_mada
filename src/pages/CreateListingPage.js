import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, ChevronLeft, ChevronRight, ImagePlus, ShieldCheck, Trash2 } from 'lucide-react';
import { listingService } from '../services/listingService';
import { CATEGORIES, CITIES, SAFETY_MESSAGE } from '../constants';

const emptyForm = { title: '', category: '', price: '', location: '', description: '', phone: '', imageFile: null, imagePreview: '' };

export default function CreateListingPage({ user, editMode = false }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const fileRef = useRef(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ ...emptyForm, phone: user?.phone || '', location: user?.city || user?.location || '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(editMode);

  useEffect(() => {
    if (!editMode || !id) return;
    let mounted = true;
    setLoading(true);
    listingService.getListingById(id)
      .then((listing) => {
        if (!mounted || !listing) return;
        if (listing.userId !== user?.id) {
          navigate('/');
          return;
        }
        setForm({
          title: listing.title || '',
          category: listing.category || '',
          price: listing.price ?? '',
          location: listing.location || '',
          description: listing.description || '',
          phone: listing.phone || user?.phone || '',
          imageFile: null,
          imagePreview: listing.images?.[0] || ''
        });
      })
      .catch((err) => { if (mounted) setErrors({ submit: err.message }); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [editMode, id, user?.id, user?.phone, navigate]);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  function handleFile(e) {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((er) => ({ ...er, image: 'Sary ihany no azo ampidirina.' }));
      return;
    }
    const preview = URL.createObjectURL(file);
    setForm((f) => ({ ...f, imageFile: file, imagePreview: preview }));
    setErrors((er) => ({ ...er, image: '' }));
    e.target.value = '';
  }

  function validateStep(target) {
    const next = {};
    if (target >= 1 && !form.imagePreview) next.image = 'Mila sary iray farafahakeliny.';
    if (target >= 2) {
      if (!form.title.trim()) next.title = 'Ampidiro ny lohateny.';
      if (!form.category) next.category = 'Mifidiana sokajy.';
      if (form.price === '' || Number(form.price) < 0) next.price = 'Ampidiro ny vidiny (0 raha maimaim-poana).';
      if (!form.location.trim()) next.location = 'Mifidiana tanàna.';
      if (!form.description.trim()) next.description = 'Manorata famaritana fohy.';
    }
    if (target >= 3) {
      if (!form.phone.trim()) next.phone = 'Ampidiro ny laharana finday.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateStep(3)) return;
    setSubmitting(true);
    setErrors({});
    try {
      const payload = { ...form };
      const saved = editMode
        ? await listingService.updateListing(id, payload, user)
        : await listingService.createListing(payload, user);
      navigate(`/listing/${saved.id}`);
    } catch (err) {
      setErrors({ submit: err.message || 'Nisy olana rehefa nitahiry.' });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="empty-state"><p>Miandry...</p></div>;

  return (
    <div className="create-page">
      <header className="page-header">
        <button type="button" className="icon-btn" onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}><ChevronLeft size={22} /></button>
        <h1>{editMode ? 'Hanova annonce' : 'Mamoaka annonce'}</h1>
        <span className="step-counter">{step}/3</span>
      </header>

      <div className="desktop-layout create-layout">
        <aside className="desktop-sidebar">
          <div className="sidebar-card">
            <h3>Dingana</h3>
            {['Sary', 'Antsipiriany', 'Fifandraisana'].map((label, i) => {
              const n = i + 1;
              return (
                <div key={n} className={`sidebar-link step-link ${step === n ? 'active' : ''} ${step > n ? 'done' : ''}`}>
                  <span className="step-dot small">{n}</span>{label}
                </div>
              );
            })}
          </div>
          <div className="sidebar-card safety-card"><ShieldCheck size={18} /><p>{SAFETY_MESSAGE}</p></div>
        </aside>

        <main className="desktop-main">
          <form className="create-form" onSubmit={handleSubmit}>
            {step === 1 && (
              <section className="form-card">
                <h2><Camera size={20} /> Sary</h2>
                <p className="form-hint">Ampidiro sary iray mazava tsara (stoké ao amin'ny Supabase Storage).</p>
                <button type="button" className="upload-zone" onClick={() => fileRef.current?.click()}>
                  <ImagePlus size={34} />
                  <strong>{form.imagePreview ? 'Hanova sary' : 'Manampy sary'}</strong>
                  <span>JPG/PNG</span>
                </button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
                {errors.image && <p className="field-error">{errors.image}</p>}
                {form.imagePreview && (
                  <div className="image-preview-grid">
                    <div className="image-preview">
                      <img src={form.imagePreview} alt="Aperçu" />
                      <button type="button" onClick={() => setForm((f) => ({ ...f, imageFile: null, imagePreview: '' }))} aria-label="Fafana"><Trash2 size={16} /></button>
                    </div>
                  </div>
                )}
                <button type="button" className="primary-btn" onClick={() => validateStep(1) && setStep(2)} disabled={!form.imagePreview}>Tohy <ChevronRight size={18} /></button>
              </section>
            )}

            {step === 2 && (
              <section className="form-card">
                <h2>Antsipirian'ny annonce</h2>
                <div className="form-grid">
                  <label className="field full"><span>Lohateny</span>
                    <input value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="Ohatra: Trano hofaina Antsirabe" />
                    {errors.title && <small className="field-error">{errors.title}</small>}
                  </label>
                  <label className="field"><span>Sokajy</span>
                    <select value={form.category} onChange={(e) => setField('category', e.target.value)}>
                      <option value="">Mifidiana sokajy</option>
                      {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                    {errors.category && <small className="field-error">{errors.category}</small>}
                  </label>
                  <label className="field"><span>Tanàna</span>
                    <select value={form.location} onChange={(e) => setField('location', e.target.value)}>
                      <option value="">Mifidiana tanàna</option>
                      {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                    </select>
                    {errors.location && <small className="field-error">{errors.location}</small>}
                  </label>
                  <label className="field"><span>Vidiny (Ariary)</span>
                    <input type="number" min="0" value={form.price} onChange={(e) => setField('price', e.target.value)} placeholder="0" />
                    {errors.price && <small className="field-error">{errors.price}</small>}
                  </label>
                  <label className="field full"><span>Famaritana</span>
                    <textarea rows={4} value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Farito ny toetry ny entana / tolotra..." />
                    {errors.description && <small className="field-error">{errors.description}</small>}
                  </label>
                </div>
                <div className="form-actions">
                  <button type="button" className="secondary-btn" onClick={() => setStep(1)}><ChevronLeft size={18} /> Miverina</button>
                  <button type="button" className="primary-btn" onClick={() => validateStep(2) && setStep(3)}>Tohy <ChevronRight size={18} /></button>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="form-card">
                <h2>Fifandraisana & famoahana</h2>
                <label className="field"><span>Laharana finday (hiseho amin'ny annonce)</span>
                  <input type="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="034 00 000 00" />
                  {errors.phone && <small className="field-error">{errors.phone}</small>}
                </label>
                <div className="warning-box"><ShieldCheck size={16} /> {SAFETY_MESSAGE}</div>
                <div className="summary-box">
                  {form.imagePreview && <img src={form.imagePreview} alt="Aperçu" />}
                  <div>
                    <p><strong>{form.title || '—'}</strong></p>
                    <p>{form.location || '—'} - {form.category || '—'}</p>
                    <p>{Number(form.price || 0).toLocaleString('fr-FR')} Ar</p>
                  </div>
                </div>
                {errors.submit && <p className="field-error">{errors.submit}</p>}
                <div className="form-actions">
                  <button type="button" className="secondary-btn" onClick={() => setStep(2)}><ChevronLeft size={18} /> Miverina</button>
                  <button type="submit" className="primary-btn" disabled={submitting}>
                    {submitting ? 'Mitahiry...' : editMode ? 'Tehirizo ny fanovana' : 'Mamoaka annonce'}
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
