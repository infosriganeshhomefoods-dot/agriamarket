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

  const featureRows = [
    { to: '/market', title: t('features.forecast'), desc: t('landing.forecastDesc') },
    { to: '/sell', title: t('features.sell'), desc: t('landing.sellDesc') },
    { to: '/profit', title: t('features.profit'), desc: t('landing.profitDesc') },
    { to: '/health/leaf', title: t('features.health'), desc: t('landing.healthDesc') },
    { to: '/preserve', title: t('preserve.title'), desc: t('landing.preserveDesc') },
    { to: '/storage', title: t('storage.title'), desc: t('landing.storageDesc') },
    { to: '/insurance', title: t('features.insurance'), desc: t('landing.insuranceDesc') },
    { to: '/devices', title: t('devices.title'), desc: t('landing.devicesDesc') }
  ];

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span>AgriMarket</span>
          </Link>
          <nav aria-label="Main menu" className="nav-links">
            <Link to="/market" className="nav-link">{t('market.title')}</Link>
            <Link to="/sell" className="nav-link">{t('sell.title')}</Link>
            <Link to="/farmer" className="nav-link">{t('dashboard.title')}</Link>
            <Link to="/login" className="nav-link">{t('login')}</Link>
            <Link to="/register" className="nav-link">{t('register')}</Link>
          </nav>
          <div role="group" aria-label={t('languageLabel')} className="lang-pill">
            <button
              type="button"
              className={`lang-btn ${i18n.language === 'te' ? 'active' : ''}`}
              aria-pressed={i18n.language === 'te'}
              onClick={() => i18n.changeLanguage('te')}
            >
              తెలుగు
            </button>
            <button
              type="button"
              className={`lang-btn ${i18n.language === 'en' ? 'active' : ''}`}
              aria-pressed={i18n.language === 'en'}
              onClick={() => i18n.changeLanguage('en')}
            >
              English
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-inner">
            <h1 className="hero-title">{t('appTitle')}</h1>
            <p className="hero-sub">{t('appSubtitle')}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/market" className="btn btn-primary">{t('landing.ctaForecast')}</Link>
              <Link to="/profit" className="btn btn-outline-light">{t('landing.ctaProfit')}</Link>
            </div>
          </div>
        </section>

        <div className="container">
          <section>
            <ul className="feature-list">
              {featureRows.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="feature-row">
                    <strong style={{ fontSize: '1.1rem' }}>{item.title}</strong>
                    <span style={{ color: 'var(--muted)' }}>{item.desc}</span>
                    <span className="feature-action">{t('landing.openNow')} →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="card" style={{ marginTop: 24 }} aria-live="polite">
            {status === 'loading' && <p style={{ margin: 0 }}>{t('loadingStatus')}</p>}
            {status === 'ok' && <p style={{ margin: 0 }}>{t('serviceOnline')}</p>}
            {status === 'error' && (
              <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span>{t('serviceError')}</span>
                <button type="button" className="btn" onClick={checkHealth}>{t('retry')}</button>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <p style={{ margin: 0 }}>{t('landing.attribution')}</p>
          <p style={{ margin: 0 }}>{t('landing.disclaimer')}</p>
        </div>
      </footer>
    </>
  );
}
