import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../api/client.js';

export default function FarmerDashboard() {
  const { t, i18n } = useTranslation();
  const [crop, setCrop] = useState('Tomato');
  const [market, setMarket] = useState('Madanapalle');
  const [history, setHistory] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [pendingOffers, setPendingOffers] = useState(0);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadDashboard = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const [histRes, offersRes] = await Promise.all([
        api.get('/api/prices/history', { params: { crop, market, limit: 7 } }),
        api.get('/api/offers', { params: { status: 'sent' } }).catch(() => ({ data: { items: [] } }))
      ]);
      const items = histRes.data?.items || [];
      setHistory(items);
      setPendingOffers((offersRes.data?.items || []).length);

      try {
        const fc = await api.get('/api/prices/forecast', { params: { crop, market } });
        setForecast(fc.data);
      } catch {
        setForecast(null);
      }
      setStatus(items.length === 0 ? 'empty' : 'success');
    } catch {
      setErrorMsg(t('dashboard.loadError'));
      setStatus('error');
    }
  }, [crop, market, t]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const latest = history[history.length - 1];

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        <Link to="/" className="btn">{t('backHome')}</Link>
        <Link to="/settings" className="btn">{t('settings.title')}</Link>
        <button type="button" className="btn" onClick={() => i18n.changeLanguage(i18n.language === 'te' ? 'en' : 'te')}>
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <section className="card">
        <h1 style={{ marginTop: 0 }}>{t('dashboard.title')}</h1>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <select value={crop} onChange={(e) => setCrop(e.target.value)} className="btn">
            {['Tomato', 'Onion', 'Chilli', 'Paddy', 'Maize'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={market} onChange={(e) => setMarket(e.target.value)} className="btn">
            {['Madanapalle', 'Kurnool', 'Guntur', 'Vijayawada'].map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </section>

      {status === 'loading' && <p>{t('dashboard.loading')}</p>}
      {status === 'error' && (
        <div role="alert" className="card">
          <p>{errorMsg}</p>
          <button type="button" className="btn" onClick={loadDashboard}>{t('retry')}</button>
        </div>
      )}
      {status === 'empty' && <section className="card"><p>{t('market.empty')}</p></section>}

      {status === 'success' && latest && (
        <>
          <section className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            <div>
              <strong>{t('dashboard.todayPrice')}</strong>
              <p style={{ fontSize: '1.4rem', margin: '4px 0' }}>₹{latest.modalPrice}/qtl</p>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                {t('market.lastDataDate')}: {String(latest.date).slice(0, 10)}
              </span>
            </div>
            <div>
              <strong>{t('dashboard.pendingOffers')}</strong>
              <p style={{ fontSize: '1.4rem', margin: '4px 0' }}>{pendingOffers}</p>
              <Link to="/offers">{t('offers.title')}</Link>
            </div>
          </section>

          {forecast?.shock && (
            <section className="card" role="alert" style={{ borderColor: 'var(--danger)' }}>
              <strong>{t('market.shockAlert')}</strong>
            </section>
          )}

          <section className="card">
            <h2 style={{ marginTop: 0 }}>{t('dashboard.miniChart')}</h2>
            <div style={{ width: '100%', height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history.map((h) => ({ date: String(h.date).slice(5, 10), price: h.modalPrice }))}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="price" stroke="#1f6f3d" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
