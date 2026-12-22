import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Landing() {
  const { t, i18n } = useTranslation();
  const [status, setStatus] = useState('loading');

  const checkHealth = useCallback(async () => {
    setStatus('loading');
    try {
      await api.get('/api/health');
      setStatus('ok');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const toggleLanguage = () => {
    const next = i18n.language === 'te' ? 'en' : 'te';
    i18n.changeLanguage(next);
  };

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <strong>{t('appTitle')}</strong>
        <button
          type="button"
          className="btn"
          onClick={toggleLanguage}
          aria-label={t('languageLabel')}
        >
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <section className="card">
        <h1 style={{ marginTop: 0 }}>{t('appTitle')}</h1>
        <p>{t('appSubtitle')}</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
          <Link to="/farmer" className="btn btn-primary">{t('dashboard.title')}</Link>
          <Link to="/market" className="btn">{t('market.title')}</Link>
          <Link to="/health/leaf" className="btn">{t('leaf.title')}</Link>
          <Link to="/health/soil" className="btn">{t('soil.title')}</Link>
          <Link to="/sell" className="btn">{t('sell.title')}</Link>
          <Link to="/profit" className="btn">{t('profit.title')}</Link>
          <Link to="/preserve" className="btn">{t('preserve.title')}</Link>
          <Link to="/storage" className="btn">{t('storage.title')}</Link>
          <Link to="/insurance" className="btn">{t('insurance.title')}</Link>
          <Link to="/devices" className="btn">{t('devices.title')}</Link>
          <Link to="/login" className="btn">{t('login')}</Link>
          <Link to="/register" className="btn">{t('register')}</Link>
        </div>
      </section>

      <section className="card">
        <ul>
          <li>{t('features.forecast')}</li>
          <li>{t('features.sell')}</li>
          <li>{t('features.profit')}</li>
          <li>{t('features.health')}</li>
          <li>{t('features.insurance')}</li>
        </ul>
      </section>

      <section className="card" aria-live="polite">
        {status === 'loading' && <p>{t('loadingStatus')}</p>}
        {status === 'ok' && <p>{t('serviceOnline')}</p>}
        {status === 'error' && (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span>{t('serviceError')}</span>
            <button type="button" className="btn" onClick={checkHealth}>{t('retry')}</button>
          </div>
        )}
      </section>
    </main>
  );
}
