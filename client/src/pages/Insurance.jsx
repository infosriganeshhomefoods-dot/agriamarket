import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { speak, listen } from '../utils/voice.js';

export default function Insurance() {
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState({
    crop: 'Paddy',
    season: 'kharif',
    year: 2026,
    surveyNumber: '',
    areaAcres: '',
    village: '',
    sowingDate: ''
  });
  const [voiceUnsupported, setVoiceUnsupported] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState('idle');

  const voiceLang = i18n.language === 'te' ? 'te-IN' : 'en-IN';

  const handleListen = (fieldKey) => {
    const ok = listen((text) => {
      setForm((prev) => ({ ...prev, [fieldKey]: text }));
    }, voiceLang);
    if (!ok) {
      setVoiceUnsupported(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.areaAcres || Number(form.areaAcres) <= 0) {
      setFieldError(t('insurance.areaRequired'));
      setStatus('error');
      return;
    }
    setStatus('loading');
    setFieldError('');
    try {
      const res = await api.post('/api/insurance/drafts', {
        ...form,
        year: Number(form.year),
        areaAcres: Number(form.areaAcres)
      });
      const detail = await api.get(`/api/insurance/drafts/${res.data.id}`);
      setSummary(detail.data);
      setStatus('success');
    } catch (err) {
      setFieldError(err.response?.data?.message || t('insurance.submitError'));
      setStatus('error');
    }
  };

  const handleRedirect = async () => {
    if (!summary?.draft?._id) return;
    try {
      await api.post(`/api/insurance/drafts/${summary.draft._id}/redirected`);
      window.open(summary.officialPortalUrl || 'https://pmfby.gov.in', '_blank', 'noopener,noreferrer');
    } catch {
      window.open('https://pmfby.gov.in', '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Link to="/" className="btn">{t('backHome')}</Link>
        <button type="button" className="btn" onClick={() => i18n.changeLanguage(i18n.language === 'te' ? 'en' : 'te')}>
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <section className="card">
        <h1 style={{ marginTop: 0 }}>{t('insurance.title')}</h1>
        <p style={{ color: 'var(--muted)' }}>{t('insurance.privacyNote')}</p>

        {voiceUnsupported && (
          <p role="status" style={{ color: 'var(--muted)' }}>{t('insurance.voiceFallback')}</p>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('market.cropLabel')}</span>
            <select value={form.crop} onChange={(e) => setForm((p) => ({ ...p, crop: e.target.value }))} className="btn">
              {['Paddy', 'Maize', 'Chilli', 'Onion', 'Tomato'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('insurance.season')}</span>
            <select value={form.season} onChange={(e) => setForm((p) => ({ ...p, season: e.target.value }))} className="btn">
              <option value="kharif">Kharif</option>
              <option value="rabi">Rabi</option>
              <option value="annual">Annual / Commercial</option>
            </select>
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('insurance.surveyNumber')}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                value={form.surveyNumber}
                onChange={(e) => setForm((p) => ({ ...p, surveyNumber: e.target.value }))}
                className="btn"
                required
              />
              <button type="button" className="btn" onClick={() => speak(t('insurance.surveyPrompt'), voiceLang)}>
                {t('insurance.readAloud')}
              </button>
              <button type="button" className="btn" onClick={() => handleListen('surveyNumber')}>
                {t('insurance.speakBtn')}
              </button>
            </div>
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('insurance.areaAcres')}</span>
            <input
              type="number"
              step="any"
              value={form.areaAcres}
              onChange={(e) => setForm((p) => ({ ...p, areaAcres: e.target.value }))}
              className="btn"
            />
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('insurance.village')}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                value={form.village}
                onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
                className="btn"
                required
              />
              <button type="button" className="btn" onClick={() => handleListen('village')}>
                {t('insurance.speakBtn')}
              </button>
            </div>
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('insurance.sowingDate')}</span>
            <input
              type="date"
              value={form.sowingDate}
              onChange={(e) => setForm((p) => ({ ...p, sowingDate: e.target.value }))}
              className="btn"
              required
            />
          </label>

          {status === 'error' && <p role="alert" style={{ color: 'var(--danger)' }}>{fieldError}</p>}

          <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
            {t('insurance.prepareBtn')}
          </button>
        </form>
      </section>

      {status === 'success' && summary && (
        <section className="card" aria-live="polite">
          <h2 style={{ marginTop: 0 }}>{t('insurance.summaryTitle')}</h2>
          <p role="status" style={{ color: 'var(--danger)', fontWeight: 700 }}>
            {t('insurance.notSubmittedNotice')}
          </p>
          <p>
            {summary.draft.crop} ({summary.draft.season} {summary.draft.year}) — {summary.draft.areaAcres} acres, {summary.draft.village}, Survey: {summary.draft.surveyNumber}
          </p>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            {t('insurance.premiumFacts')}
          </p>
          <button type="button" className="btn btn-primary" onClick={handleRedirect}>
            {t('insurance.proceedPortal')}
          </button>
        </section>
      )}
    </main>
  );
}
