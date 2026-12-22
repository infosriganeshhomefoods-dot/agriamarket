import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Sell() {
  const { t, i18n } = useTranslation();
  const [crop, setCrop] = useState('Tomato');
  const [quantity, setQuantity] = useState(20);
  const [expectedPrice, setExpectedPrice] = useState(2100);
  const [listings, setListings] = useState([]);
  const [matches, setMatches] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadListings = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await api.get('/api/listings');
      const items = res.data?.items || [];
      setListings(items);
      setStatus(items.length === 0 ? 'empty' : 'success');
    } catch {
      setErrorMsg(t('sell.loadError'));
      setStatus('error');
    }
  }, [t]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/listings', {
        crop,
        quantity: Number(quantity),
        expectedPrice: Number(expectedPrice)
      });
      await loadListings();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('sell.createError'));
      setStatus('error');
    }
  };

  const loadMatches = async (id) => {
    try {
      const res = await api.get(`/api/listings/${id}/matches`);
      setMatches(res.data?.matches || []);
    } catch {
      setMatches([]);
    }
  };

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Link to="/" className="btn">{t('backHome')}</Link>
        <Link to="/offers" className="btn">{t('offers.title')}</Link>
        <button type="button" className="btn" onClick={() => i18n.changeLanguage(i18n.language === 'te' ? 'en' : 'te')}>
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <section className="card">
        <h1 style={{ marginTop: 0 }}>{t('sell.title')}</h1>
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('market.cropLabel')}</span>
            <select value={crop} onChange={(e) => setCrop(e.target.value)} className="btn">
              {['Tomato', 'Onion', 'Chilli', 'Paddy', 'Maize'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('sell.quantity')}</span>
            <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="btn" />
          </label>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('sell.expectedPrice')}</span>
            <input type="number" min="1" value={expectedPrice} onChange={(e) => setExpectedPrice(e.target.value)} className="btn" />
          </label>
          <button type="submit" className="btn btn-primary">{t('sell.submit')}</button>
        </form>
      </section>

      {status === 'loading' && <p>{t('sell.loading')}</p>}
      {status === 'error' && (
        <div role="alert" className="card">
          <p>{errorMsg}</p>
          <button type="button" className="btn" onClick={loadListings}>{t('retry')}</button>
        </div>
      )}
      {status === 'empty' && <section className="card"><p>{t('sell.empty')}</p></section>}

      {listings.length > 0 && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{t('sell.myListings')}</h2>
          {listings.map((l) => (
            <div key={l._id} style={{ borderTop: '1px solid var(--border)', padding: '8px 0', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <span>{l.crop} — {l.quantity} qtl (₹{l.expectedPrice || '-'}) [{l.status}]</span>
              <button type="button" className="btn" onClick={() => loadMatches(l._id)}>{t('sell.findMatches')}</button>
            </div>
          ))}
        </section>
      )}

      {matches.length > 0 && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{t('sell.matchedBuyers')}</h2>
          {matches.map((m) => (
            <div key={m.requirementId} style={{ borderTop: '1px solid var(--border)', padding: '8px 0' }}>
              <strong>{m.company}</strong> — ₹{m.offeredPrice}/qtl (Score: {Math.round(m.score * 100)}%)
              <p style={{ margin: '4px 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
                Price: {m.parts.price}, Distance: {m.parts.distance}, Qty Fit: {m.parts.quantityFit}, History: {m.parts.history}
              </p>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
