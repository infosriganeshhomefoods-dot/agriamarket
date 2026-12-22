import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Offers() {
  const { t, i18n } = useTranslation();
  const [offers, setOffers] = useState([]);
  const [contacts, setContacts] = useState({});
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadOffers = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await api.get('/api/offers');
      const items = res.data?.items || [];
      setOffers(items);
      setStatus(items.length === 0 ? 'empty' : 'success');
    } catch {
      setErrorMsg(t('offers.loadError'));
      setStatus('error');
    }
  }, [t]);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  const handleRespond = async (id, action) => {
    if (typeof window !== 'undefined' && !window.confirm(`${action}?`)) return;
    try {
      await api.patch(`/api/offers/${id}`, { action });
      await loadOffers();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('offers.actionError'));
      setStatus('error');
    }
  };

  const revealContact = async (id) => {
    try {
      const res = await api.get(`/api/offers/${id}/contact`);
      setContacts((prev) => ({ ...prev, [id]: res.data }));
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('offers.contactBlocked'));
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
        <h1 style={{ marginTop: 0 }}>{t('offers.title')}</h1>
        {status === 'loading' && <p>{t('offers.loading')}</p>}
        {status === 'error' && (
          <div role="alert">
            <p>{errorMsg}</p>
            <button type="button" className="btn" onClick={loadOffers}>{t('retry')}</button>
          </div>
        )}
        {status === 'empty' && <p>{t('offers.empty')}</p>}

        {offers.map((o) => (
          <div key={o._id} style={{ borderTop: '1px solid var(--border)', padding: '12px 0' }}>
            <p>
              <strong>{o.listingId?.crop || 'Crop'}</strong> — ₹{o.price}/qtl × {o.quantity} qtl [{o.status}]
            </p>
            {(o.status === 'sent' || o.status === 'countered') && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={() => handleRespond(o._id, 'accept')}>
                  {t('offers.accept')}
                </button>
                <button type="button" className="btn" onClick={() => handleRespond(o._id, 'reject')}>
                  {t('offers.reject')}
                </button>
              </div>
            )}
            {o.status === 'accepted' && (
              <div>
                <button type="button" className="btn" onClick={() => revealContact(o._id)}>
                  {t('offers.showContact')}
                </button>
                {contacts[o._id] && (
                  <p style={{ marginTop: 8 }}>
                    Farmer: {contacts[o._id].farmer?.phone} | Buyer: {contacts[o._id].buyer?.phone}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </section>
    </main>
  );
}
