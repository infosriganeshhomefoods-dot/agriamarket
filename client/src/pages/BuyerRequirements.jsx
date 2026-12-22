import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function BuyerRequirements() {
  const { t, i18n } = useTranslation();
  const [crop, setCrop] = useState('Tomato');
  const [quantity, setQuantity] = useState(50);
  const [price, setPrice] = useState(2200);
  const [validTill, setValidTill] = useState('');
  const [requirements, setRequirements] = useState([]);
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const [reqRes, listRes] = await Promise.all([
        api.get('/api/requirements'),
        api.get('/api/listings')
      ]);
      setRequirements(reqRes.data?.items || []);
      setListings(listRes.data?.items || []);
      setStatus('success');
    } catch {
      setErrorMsg(t('buyer.loadError'));
      setStatus('error');
    }
  }, [t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/requirements', {
        crop,
        quantity: Number(quantity),
        price: Number(price),
        validTill
      });
      await loadData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('buyer.submitError'));
      setStatus('error');
    }
  };

  const sendOffer = async (listing) => {
    try {
      await api.post('/api/offers', {
        listingId: listing._id,
        price: listing.expectedPrice || Number(price),
        quantity: listing.quantity
      });
      await loadData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('offers.actionError'));
      setStatus('error');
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
        <h1 style={{ marginTop: 0 }}>{t('buyer.requirementsTitle')}</h1>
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
            <input type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} className="btn" />
          </label>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('buyer.validTill')}</span>
            <input type="date" value={validTill} onChange={(e) => setValidTill(e.target.value)} className="btn" required />
          </label>
          <button type="submit" className="btn btn-primary">{t('buyer.postRequirement')}</button>
        </form>
      </section>

      {status === 'error' && (
        <div role="alert" className="card">
          <p>{errorMsg}</p>
          <button type="button" className="btn" onClick={loadData}>{t('retry')}</button>
        </div>
      )}

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t('buyer.openListings')}</h2>
        {listings.length === 0 ? <p>{t('sell.empty')}</p> : listings.map((l) => (
          <div key={l._id} style={{ borderTop: '1px solid var(--border)', padding: '8px 0', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <span>{l.crop} — {l.quantity} qtl (₹{l.expectedPrice || '-'})</span>
            <button type="button" className="btn" onClick={() => sendOffer(l)}>{t('buyer.sendOffer')}</button>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t('buyer.activeRequirements')}</h2>
        {requirements.length === 0 ? <p>{t('buyer.noRequirements')}</p> : requirements.map((r) => (
          <div key={r._id} style={{ borderTop: '1px solid var(--border)', padding: '8px 0' }}>
            {r.crop} — {r.quantity} qtl @ ₹{r.price} ({r.buyerId?.company})
          </div>
        ))}
      </section>
    </main>
  );
}
