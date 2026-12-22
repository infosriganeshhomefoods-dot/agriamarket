import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

const DEFAULT_OPT_A = { label: 'Mandi / Intermediary', price: 2000, commissionPct: 6, fees: 0, transport: 1000, packing: 600, storage: 0 };
const DEFAULT_OPT_B = { label: 'Direct to Industry', price: 2100, commissionPct: 0, fees: 0, transport: 2500, packing: 800, storage: 0 };

export default function Profit() {
  const { t, i18n } = useTranslation();
  const [qty, setQty] = useState(20);
  const [cultivationCost, setCultivationCost] = useState(30000);
  const [optA, setOptA] = useState(DEFAULT_OPT_A);
  const [optB, setOptB] = useState(DEFAULT_OPT_B);
  const [status, setStatus] = useState('idle');
  const [results, setResults] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCompare = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await api.post('/api/profit/compare', {
        qty: Number(qty),
        cultivationCost: Number(cultivationCost),
        options: [optA, optB].map((o) => ({
          label: o.label,
          price: Number(o.price),
          commissionPct: Number(o.commissionPct),
          fees: Number(o.fees),
          transport: Number(o.transport),
          packing: Number(o.packing),
          storage: Number(o.storage)
        }))
      });
      setResults(res.data);
      setStatus('success');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('profit.error'));
      setStatus('error');
    }
  };

  const renderOpt = (opt, setOpt) => (
    <div className="card" style={{ flex: '1 1 280px' }}>
      <h3 style={{ marginTop: 0 }}>{opt.label}</h3>
      {['price', 'commissionPct', 'fees', 'transport', 'packing', 'storage'].map((k) => (
        <label key={k} style={{ display: 'block', marginBottom: 8 }}>
          <span style={{ display: 'block', fontWeight: 600 }}>{k}</span>
          <input
            type="number"
            min="0"
            value={opt[k]}
            onChange={(e) => setOpt((prev) => ({ ...prev, [k]: e.target.value }))}
            className="btn"
            style={{ width: '100%' }}
          />
        </label>
      ))}
    </div>
  );

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Link to="/" className="btn">{t('backHome')}</Link>
        <button type="button" className="btn" onClick={() => i18n.changeLanguage(i18n.language === 'te' ? 'en' : 'te')}>
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <section className="card">
        <h1 style={{ marginTop: 0 }}>{t('profit.title')}</h1>
        <p style={{ color: 'var(--muted)' }}>{t('profit.assumptionNote')}</p>

        <form onSubmit={handleCompare}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
            <label>
              <span style={{ display: 'block', fontWeight: 600 }}>{t('profit.qty')}</span>
              <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className="btn" />
            </label>
            <label>
              <span style={{ display: 'block', fontWeight: 600 }}>{t('profit.cultivationCost')}</span>
              <input type="number" min="0" value={cultivationCost} onChange={(e) => setCultivationCost(e.target.value)} className="btn" />
            </label>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {renderOpt(optA, setOptA)}
            {renderOpt(optB, setOptB)}
          </div>

          <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
            {t('profit.compareBtn')}
          </button>
        </form>
      </section>

      {status === 'error' && <p role="alert" style={{ color: 'var(--danger)' }}>{errorMsg}</p>}

      {status === 'success' && results && (
        <section className="card" aria-live="polite">
          <h2 style={{ marginTop: 0 }}>{t('profit.resultTitle')}</h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {results.results.map((r) => (
              <div key={r.label} className="card" style={{ flex: '1 1 240px' }}>
                <strong>{r.label}</strong>
                <p>{t('profit.netIncome')}: ₹{r.netIncome}</p>
                <p><strong>{t('profit.profit')}: ₹{r.profit}</strong></p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
