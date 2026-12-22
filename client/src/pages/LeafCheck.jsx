import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

const CROPS = ['Tomato', 'Onion', 'Chilli', 'Paddy', 'Maize'];

export default function LeafCheck() {
  const { t, i18n } = useTranslation();
  const [crop, setCrop] = useState('Tomato');
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('empty');
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg(t('leaf.selectFileError'));
      setStatus('error');
      return;
    }

    setStatus('loading');
    setErrorMsg('');
    try {
      const form = new FormData();
      form.append('crop', crop);
      form.append('file', file);
      const res = await api.post('/api/health/leaf', form);
      setResult(res.data);
      setStatus('success');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('leaf.uploadError'));
      setStatus('error');
    }
  };

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Link to="/" className="btn">{t('backHome')}</Link>
        <button
          type="button"
          className="btn"
          onClick={() => i18n.changeLanguage(i18n.language === 'te' ? 'en' : 'te')}
          aria-label={t('languageLabel')}
        >
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <section className="card">
        <h1 style={{ marginTop: 0 }}>{t('leaf.title')}</h1>
        <p style={{ color: 'var(--muted)' }}>{t('leaf.disclaimer')}</p>

        <div style={{ background: '#f0f7f2', padding: 12, borderRadius: 8, marginBottom: 16 }}>
          <strong>{t('leaf.tipsTitle')}</strong>
          <ul style={{ marginBottom: 0 }}>
            <li>{t('leaf.tipLight')}</li>
            <li>{t('leaf.tipFocus')}</li>
            <li>{t('leaf.tipSingle')}</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('market.cropLabel')}</span>
            <select value={crop} onChange={(e) => setCrop(e.target.value)} className="btn">
              {CROPS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('leaf.uploadLabel')}</span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              capture="environment"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="btn"
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
            {status === 'loading' ? t('leaf.analyzing') : t('leaf.submit')}
          </button>
        </form>
      </section>

      {status === 'error' && (
        <section className="card" role="alert">
          <p>{errorMsg}</p>
          <button type="button" className="btn" onClick={() => setStatus('empty')}>
            {t('retry')}
          </button>
        </section>
      )}

      {status === 'success' && result && (
        <section className="card" aria-live="polite">
          <h2 style={{ marginTop: 0 }}>{t('leaf.resultTitle')}</h2>
          <p>
            <strong>{t('leaf.labelField')}:</strong>{' '}
            {result.uncertain ? t('leaf.uncertainLabel') : result.label}
          </p>
          <p>
            <strong>{t('leaf.confidenceField')}:</strong>{' '}
            {Math.round((result.confidence || 0) * 100)}%
          </p>
          {result.uncertain && (
            <p role="status" style={{ color: 'var(--danger)', fontWeight: 600 }}>
              {t('leaf.uncertainAdvice')}
            </p>
          )}
          <p>
            <strong>{t('leaf.officerAdviceTitle')}:</strong> {result.advice}
          </p>
        </section>
      )}
    </main>
  );
}
