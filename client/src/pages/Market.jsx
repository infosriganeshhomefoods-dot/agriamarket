import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import ForecastChart from '../components/ForecastChart.jsx';

const DEFAULT_CROPS = ['Tomato', 'Onion', 'Chilli', 'Paddy', 'Maize'];
const DEFAULT_MARKETS = ['Madanapalle', 'Kurnool', 'Guntur', 'Vijayawada'];

export default function Market() {
  const { t, i18n } = useTranslation();
  const [crop, setCrop] = useState('Tomato');
  const [market, setMarket] = useState('Madanapalle');
  const [crops, setCrops] = useState(DEFAULT_CROPS);
  const [markets, setMarkets] = useState(DEFAULT_MARKETS);
  const [state, setState] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [history, setHistory] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [compare, setCompare] = useState([]);
  const [signals, setSignals] = useState(null);

  const loadMarketData = useCallback(async () => {
    setState('loading');
    setErrorMsg('');
    try {
      const [metaRes, histRes, cmpRes, sigRes] = await Promise.all([
        api.get('/api/meta/crops'),
        api.get('/api/prices/history', { params: { crop, market } }),
        api.get('/api/prices/compare', { params: { crop } }),
        api.get('/api/prices/signals', { params: { crop, market } })
      ]);

      if (metaRes.data?.supportedCrops?.length) setCrops(metaRes.data.supportedCrops);
      if (metaRes.data?.markets?.length) setMarkets(metaRes.data.markets);

      const histItems = histRes.data?.items || [];
      setHistory(histItems);
      setCompare(cmpRes.data?.items || []);
      setSignals(sigRes.data || null);

      try {
        const fcRes = await api.get('/api/prices/forecast', { params: { crop, market } });
        setForecast(fcRes.data);
      } catch {
        setForecast(null);
      }

      setState(histItems.length === 0 ? 'empty' : 'success');
    } catch {
      setErrorMsg(t('market.loadError'));
      setState('error');
    }
  }, [crop, market, t]);

  useEffect(() => {
    loadMarketData();
  }, [loadMarketData]);

  const isDemo = history.some((h) => h.source === 'DEMO');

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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0 }}>{t('market.title')}</h1>
          {isDemo && (
            <span style={{ background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: 6, fontWeight: 700, fontSize: '0.85rem' }}>
              DEMO
            </span>
          )}
        </div>
        <p style={{ color: 'var(--muted)' }}>{t('market.uncertaintyNotice')}</p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('market.cropLabel')}</span>
            <select value={crop} onChange={(e) => setCrop(e.target.value)} className="btn">
              {crops.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('market.marketLabel')}</span>
            <select value={market} onChange={(e) => setMarket(e.target.value)} className="btn">
              {markets.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {state === 'loading' && (
        <section className="card" aria-live="polite">
          <p>{t('market.loading')}</p>
        </section>
      )}

      {state === 'error' && (
        <section className="card" role="alert">
          <p>{errorMsg}</p>
          <button type="button" className="btn btn-primary" onClick={loadMarketData}>
            {t('retry')}
          </button>
        </section>
      )}

      {state === 'empty' && (
        <section className="card">
          <p>{t('market.empty')}</p>
        </section>
      )}

      {state === 'success' && (
        <>
          {forecast?.shock && (
            <section className="card" role="alert" style={{ borderColor: 'var(--danger)' }}>
              <strong>{t('market.shockAlert')}</strong>
              <p>{forecast.shockDetail?.explanation || t('market.shockDefault')}</p>
            </section>
          )}

          {signals && (
            <section className="card">
              <h2 style={{ marginTop: 0 }}>{t('market.signalTitle')}</h2>
              <p>{signals.signal}</p>
              {signals.lastDataDate && (
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                  {t('market.lastDataDate')}: {String(signals.lastDataDate).slice(0, 10)}
                </p>
              )}
            </section>
          )}

          <section className="card">
            <ForecastChart history={history} forecastDays={forecast?.days || []} />
            {!forecast && <p style={{ color: 'var(--muted)' }}>{t('market.forecastUnavailable')}</p>}
          </section>

          {forecast?.reasons?.length > 0 && (
            <section className="card">
              <h2 style={{ marginTop: 0 }}>{t('market.reasonsTitle')}</h2>
              <ul>
                {forecast.reasons.map((r, idx) => (
                  <li key={idx}>
                    {r.feature}: {r.effect >= 0 ? `+${r.effect}` : r.effect}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="card">
            <h2 style={{ marginTop: 0 }}>{t('market.compareTitle')}</h2>
            {compare.length === 0 ? (
              <p>{t('market.empty')}</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th align="left">{t('market.marketLabel')}</th>
                      <th align="left">{t('market.modalPrice')}</th>
                      <th align="left">{t('market.arrivalsLabel')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compare.slice(0, 10).map((row, idx) => (
                      <tr key={idx} style={{ borderTop: '1px solid var(--border)' }}>
                        <td>{row.market}</td>
                        <td>₹{row.modalPrice}</td>
                        <td>{row.arrivals ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
