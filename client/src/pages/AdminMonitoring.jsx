import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function AdminMonitoring() {
  const { t, i18n } = useTranslation();
  const [monitoring, setMonitoring] = useState(null);
  const [audit, setAudit] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const [monRes, audRes] = await Promise.all([
        api.get('/api/admin/monitoring'),
        api.get('/api/admin/audit')
      ]);
      setMonitoring(monRes.data);
      setAudit(audRes.data?.items || []);
      setStatus('success');
    } catch {
      setErrorMsg(t('admin.loadError'));
      setStatus('error');
    }
  }, [t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Link to="/" className="btn">{t('backHome')}</Link>
        <button type="button" className="btn" onClick={() => i18n.changeLanguage(i18n.language === 'te' ? 'en' : 'te')}>
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <h1 style={{ marginTop: 0 }}>{t('admin.monitoringTitle')}</h1>
      {status === 'loading' && <p>{t('admin.loading')}</p>}
      {status === 'error' && (
        <div role="alert" className="card">
          <p>{errorMsg}</p>
          <button type="button" className="btn" onClick={loadData}>{t('retry')}</button>
        </div>
      )}

      {status === 'success' && monitoring && (
        <>
          <section className="card">
            <h2 style={{ marginTop: 0 }}>{t('admin.freshnessTitle')}</h2>
            <p>Total Price Rows: {monitoring.dataFreshness?.totalPriceRows}</p>
            <p>Latest Price Date: {monitoring.dataFreshness?.latestPriceDate ? String(monitoring.dataFreshness.latestPriceDate).slice(0, 10) : '-'}</p>
            <p>Failed Jobs: {monitoring.failedJobs?.length || 0}</p>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>{t('admin.auditTitle')}</h2>
            {audit.length === 0 ? <p>No audit entries yet.</p> : audit.map((a) => (
              <div key={a._id} style={{ borderTop: '1px solid var(--border)', padding: '6px 0' }}>
                <strong>{a.action}</strong> — {a.target} ({String(a.at).slice(0, 19)})
              </div>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
