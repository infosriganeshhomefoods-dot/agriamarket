import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function AdminBuyers() {
  const { t, i18n } = useTranslation();
  const [pending, setPending] = useState([]);
  const [reasons, setReasons] = useState({});
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadPending = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await api.get('/api/admin/buyers/pending');
      const items = res.data?.items || [];
      setPending(items);
      setStatus(items.length === 0 ? 'empty' : 'success');
    } catch {
      setErrorMsg(t('admin.loadError'));
      setStatus('error');
    }
  }, [t]);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const handleDecision = async (id, decision) => {
    try {
      await api.patch(`/api/admin/buyers/${id}/verify`, {
        decision,
        reason: decision === 'reject' ? reasons[id] || '' : undefined
      });
      await loadPending();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('admin.verifyError'));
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
        <h1 style={{ marginTop: 0 }}>{t('admin.buyersTitle')}</h1>
        {status === 'loading' && <p>{t('admin.loading')}</p>}
        {status === 'error' && (
          <div role="alert">
            <p>{errorMsg}</p>
            <button type="button" className="btn" onClick={loadPending}>{t('retry')}</button>
          </div>
        )}
        {status === 'empty' && <p>{t('admin.noPendingBuyers')}</p>}

        {pending.map((b) => (
          <div key={b._id} style={{ borderTop: '1px solid var(--border)', padding: '12px 0' }}>
            <p><strong>{b.company}</strong> — Licence: {b.licenceRef || '-'}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={() => handleDecision(b._id, 'approve')}>
                {t('admin.approve')}
              </button>
              <input
                type="text"
                placeholder={t('admin.rejectReason')}
                value={reasons[b._id] || ''}
                onChange={(e) => setReasons((prev) => ({ ...prev, [b._id]: e.target.value }))}
                className="btn"
              />
              <button type="button" className="btn" onClick={() => handleDecision(b._id, 'reject')}>
                {t('admin.reject')}
              </button>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
