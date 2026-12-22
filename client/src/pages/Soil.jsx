import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

const FIELDS = ['ph', 'n', 'p', 'k', 'ec', 'oc', 's', 'zn', 'fe', 'cu', 'mn', 'b'];

export default function Soil() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [crop, setCrop] = useState('Tomato');
  const [testDate, setTestDate] = useState('');
  const [lastFertiliserDate, setLastFertiliserDate] = useState('');
  const [irrigationPerWeek, setIrrigationPerWeek] = useState('');
  const [values, setValues] = useState({});
  const [ocrStatus, setOcrStatus] = useState('idle');
  const [saveStatus, setSaveStatus] = useState('idle');
  const [retestWarning, setRetestWarning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleOcrUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrStatus('loading');
    setErrorMsg('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await api.post('/api/health/soil/upload', form);
      setValues((prev) => ({ ...prev, ...(res.data.values || {}) }));
      setOcrStatus(res.data.manualFallback ? 'manual' : 'done');
    } catch {
      setOcrStatus('manual');
    }
  };

  const handleSaveAndAnalyse = async (e) => {
    e.preventDefault();
    if (!testDate) {
      setErrorMsg(t('soil.dateRequired'));
      setSaveStatus('error');
      return;
    }
    setSaveStatus('loading');
    setErrorMsg('');
    try {
      const numericValues = {};
      for (const k of FIELDS) {
        if (values[k] !== undefined && values[k] !== '') {
          numericValues[k] = Number(values[k]);
        }
      }
      const saveRes = await api.post('/api/health/soil', {
        testDate,
        values: numericValues,
        lastFertiliserDate: lastFertiliserDate || undefined,
        irrigationPerWeek: irrigationPerWeek !== '' ? Number(irrigationPerWeek) : undefined
      });
      setRetestWarning(Boolean(saveRes.data.retestWarning));

      const analyseRes = await api.post('/api/health/analyse', {
        crop,
        soilReportId: saveRes.data.id
      });
      setSaveStatus('success');
      navigate('/health/result', { state: { result: analyseRes.data, retestWarning: saveRes.data.retestWarning } });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('soil.saveError'));
      setSaveStatus('error');
    }
  };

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
        <h1 style={{ marginTop: 0 }}>{t('soil.title')}</h1>
        <p style={{ color: 'var(--muted)' }}>{t('soil.ocrNotice')}</p>

        <label style={{ display: 'block', marginBottom: 12 }}>
          <span style={{ display: 'block', fontWeight: 600 }}>{t('soil.uploadLabel')}</span>
          <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={handleOcrUpload} className="btn" />
        </label>
        {ocrStatus === 'loading' && <p>{t('soil.ocrLoading')}</p>}
        {ocrStatus === 'manual' && <p role="status">{t('soil.manualNotice')}</p>}
      </section>

      <section className="card">
        <form onSubmit={handleSaveAndAnalyse} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('market.cropLabel')}</span>
            <select value={crop} onChange={(e) => setCrop(e.target.value)} className="btn">
              {['Tomato', 'Onion', 'Chilli', 'Paddy', 'Maize'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('soil.testDateLabel')}</span>
            <input type="date" value={testDate} onChange={(e) => setTestDate(e.target.value)} className="btn" required />
          </label>

          {retestWarning && (
            <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600 }}>
              {t('soil.retestWarning')}
            </p>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
            {FIELDS.map((field) => (
              <label key={field}>
                <span style={{ display: 'block', fontWeight: 600 }}>{field.toUpperCase()}</span>
                <input
                  type="number"
                  step="any"
                  value={values[field] ?? ''}
                  onChange={(e) => setValues((prev) => ({ ...prev, [field]: e.target.value }))}
                  className="btn"
                  style={{ width: '100%' }}
                />
              </label>
            ))}
          </div>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('soil.fertiliserLabel')}</span>
            <input type="date" value={lastFertiliserDate} onChange={(e) => setLastFertiliserDate(e.target.value)} className="btn" />
          </label>

          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('soil.irrigationLabel')}</span>
            <input type="number" min="0" value={irrigationPerWeek} onChange={(e) => setIrrigationPerWeek(e.target.value)} className="btn" />
          </label>

          {saveStatus === 'error' && (
            <div role="alert" style={{ color: 'var(--danger)' }}>
              <p>{errorMsg}</p>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={saveStatus === 'loading'}>
            {saveStatus === 'loading' ? t('soil.saving') : t('soil.confirmAndAnalyse')}
          </button>
        </form>
      </section>
    </main>
  );
}
