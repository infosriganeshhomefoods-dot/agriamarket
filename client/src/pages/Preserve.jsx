import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Preserve() {
  const { t, i18n } = useTranslation();
  const [crop, setCrop] = useState('Tomato');
  const [guidance, setGuidance] = useState(null);
  const [gStatus, setGStatus] = useState('loading');

  const [qty, setQty] = useState(20);
  const [todayPrice, setTodayPrice] = useState(1800);
  const [laterPrice, setLaterPrice] = useState(2200);
  const [lossPct, setLossPct] = useState(5);
  const [days, setDays] = useState(7);
  const [storageCost, setStorageCost] = useState(1500);
  const [extraTransport, setExtraTransport] = useState(500);
  const [decision, setDecision] = useState(null);
  const [calcError, setCalcError] = useState('');

  const loadGuidance = useCallback(async () => {
    setGStatus('loading');
    try {
      const res = await api.get(`/api/guidance/${crop}`, { params: { language: i18n.language } });
      setGuidance(res.data);
      setGStatus('success');
    } catch {
      setGuidance(null);
      setGStatus('empty');
    }
  }, [crop, i18n.language]);

  useEffect(() => {
    loadGuidance();
  }, [loadGuidance]);

  const readAloud = () => {
    if (!guidance || typeof window === 'undefined' || !window.speechSynthesis) return;
    const text = `${guidance.crop}. ${guidance.harvestSign}. ${guidance.preservation}`;
    const u = new window.SpeechSynthesisUtterance(text);
    u.lang = i18n.language === 'te' ? 'te-IN' : 'en-IN';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setCalcError('');
    try {
      const res = await api.post('/api/storage/decision', {
        qty: Number(qty),
        todayPrice: Number(todayPrice),
        laterPrice: Number(laterPrice),
        lossPct: Number(lossPct),
        days: Number(days),
        storageCost: Number(storageCost),
        extraTransport: Number(extraTransport)
      });
      setDecision(res.data);
    } catch (err) {
      setCalcError(err.response?.data?.message || t('preserve.calcError'));
    }
  };

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Link to="/" className="btn">{t('backHome')}</Link>
        <Link to="/storage" className="btn">{t('storage.title')}</Link>
        <button type="button" className="btn" onClick={() => i18n.changeLanguage(i18n.language === 'te' ? 'en' : 'te')}>
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <section className="card">
        <h1 style={{ marginTop: 0 }}>{t('preserve.title')}</h1>
        <label>
          <span style={{ display: 'block', fontWeight: 600 }}>{t('market.cropLabel')}</span>
          <select value={crop} onChange={(e) => setCrop(e.target.value)} className="btn">
            {['Tomato', 'Onion', 'Chilli', 'Paddy', 'Maize'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

        {gStatus === 'loading' && <p>{t('preserve.loading')}</p>}
        {gStatus === 'empty' && <p>{t('preserve.noGuidance')}</p>}
        {gStatus === 'success' && guidance && (
          <div style={{ marginTop: 12 }}>
            <p><strong>{t('preserve.harvestSign')}:</strong> {guidance.harvestSign}</p>
            <p><strong>{t('preserve.method')}:</strong> {guidance.preservation}</p>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              {t('preserve.source')}: {guidance.source}
            </p>
            <button type="button" className="btn" onClick={readAloud}>{t('preserve.readAloud')}</button>
          </div>
        )}
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t('preserve.calcTitle')}</h2>
        <form onSubmit={handleCalculate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
          <label><span>{t('profit.qty')}</span><input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className="btn" style={{ width: '100%' }} /></label>
          <label><span>{t('preserve.todayPrice')}</span><input type="number" min="1" value={todayPrice} onChange={(e) => setTodayPrice(e.target.value)} className="btn" style={{ width: '100%' }} /></label>
          <label><span>{t('preserve.laterPrice')}</span><input type="number" min="1" value={laterPrice} onChange={(e) => setLaterPrice(e.target.value)} className="btn" style={{ width: '100%' }} /></label>
          <label><span>{t('preserve.lossPct')}</span><input type="number" min="0" max="100" value={lossPct} onChange={(e) => setLossPct(e.target.value)} className="btn" style={{ width: '100%' }} /></label>
          <label><span>{t('preserve.days')}</span><input type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} className="btn" style={{ width: '100%' }} /></label>
          <label><span>{t('preserve.storageCost')}</span><input type="number" min="0" value={storageCost} onChange={(e) => setStorageCost(e.target.value)} className="btn" style={{ width: '100%' }} /></label>
          <label><span>{t('preserve.extraTransport')}</span><input type="number" min="0" value={extraTransport} onChange={(e) => setExtraTransport(e.target.value)} className="btn" style={{ width: '100%' }} /></label>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>{t('preserve.calcBtn')}</button>
          </div>
        </form>
        {calcError && <p role="alert" style={{ color: 'var(--danger)' }}>{calcError}</p>}
        {decision && (
          <div style={{ marginTop: 12 }} aria-live="polite">
            <p><strong>{t('preserve.gain')}:</strong> ₹{decision.storeGain} ({decision.recommendation})</p>
            {decision.warning && <p role="alert" style={{ color: 'var(--danger)' }}>{decision.warning}</p>}
          </div>
        )}
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t('preserve.globalTechTitle')}</h2>
        <ul>
          <li>{t('preserve.techDrip')}</li>
          <li>{t('preserve.techSolar')}</li>
          <li>{t('preserve.techHermetic')}</li>
          <li>{t('preserve.techPrecision')}</li>
          <li>{t('preserve.techFuture')}</li>
        </ul>
      </section>
    </main>
  );
}
