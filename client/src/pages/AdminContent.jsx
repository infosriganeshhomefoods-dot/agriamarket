import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function AdminContent() {
  const { t, i18n } = useTranslation();
  const [msg, setMsg] = useState('');
  const [storageForm, setStorageForm] = useState({ name: '', type: 'cold', lat: 13.55, lng: 78.5, district: '', contact: '', sourceUrl: '' });
  const [guidanceForm, setGuidanceForm] = useState({ crop: 'Tomato', teSign: '', enSign: '', tePres: '', enPres: '', source: '' });
  const [ruleForm, setRuleForm] = useState({ crop: 'Tomato', parameter: 'ph', low: 5.5, high: 7.5, unit: 'pH', source: '' });

  const submitStorage = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/admin/storage', {
        ...storageForm,
        lat: Number(storageForm.lat),
        lng: Number(storageForm.lng)
      });
      setMsg('Storage facility added');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to add storage');
    }
  };

  const submitGuidance = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/admin/guidance/${guidanceForm.crop}`, {
        harvestSigns: { te: guidanceForm.teSign, en: guidanceForm.enSign },
        preservation: { te: guidanceForm.tePres, en: guidanceForm.enPres },
        source: guidanceForm.source,
        published: true
      });
      setMsg('Guidance published');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to publish guidance');
    }
  };

  const submitRule = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/admin/rules/${ruleForm.crop}`, {
        source: ruleForm.source,
        ranges: [{
          parameter: ruleForm.parameter,
          low: Number(ruleForm.low),
          high: Number(ruleForm.high),
          unit: ruleForm.unit
        }]
      });
      setMsg('Crop rule updated');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to update rule');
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

      <h1 style={{ marginTop: 0 }}>{t('admin.contentTitle')}</h1>
      {msg && <p role="status" className="card">{msg}</p>}

      <section className="card">
        <h2>{t('admin.addStorage')}</h2>
        <form onSubmit={submitStorage} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input placeholder="Name" value={storageForm.name} onChange={(e) => setStorageForm((p) => ({ ...p, name: e.target.value }))} className="btn" required />
          <input placeholder="District" value={storageForm.district} onChange={(e) => setStorageForm((p) => ({ ...p, district: e.target.value }))} className="btn" required />
          <input placeholder="Contact" value={storageForm.contact} onChange={(e) => setStorageForm((p) => ({ ...p, contact: e.target.value }))} className="btn" required />
          <input placeholder="Source URL (required)" value={storageForm.sourceUrl} onChange={(e) => setStorageForm((p) => ({ ...p, sourceUrl: e.target.value }))} className="btn" required />
          <button type="submit" className="btn btn-primary">Save Storage</button>
        </form>
      </section>

      <section className="card">
        <h2>{t('admin.publishGuidance')}</h2>
        <form onSubmit={submitGuidance} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input placeholder="Harvest (TE)" value={guidanceForm.teSign} onChange={(e) => setGuidanceForm((p) => ({ ...p, teSign: e.target.value }))} className="btn" required />
          <input placeholder="Harvest (EN)" value={guidanceForm.enSign} onChange={(e) => setGuidanceForm((p) => ({ ...p, enSign: e.target.value }))} className="btn" required />
          <input placeholder="Preserve (TE)" value={guidanceForm.tePres} onChange={(e) => setGuidanceForm((p) => ({ ...p, tePres: e.target.value }))} className="btn" required />
          <input placeholder="Preserve (EN)" value={guidanceForm.enPres} onChange={(e) => setGuidanceForm((p) => ({ ...p, enPres: e.target.value }))} className="btn" required />
          <input placeholder="Source (required)" value={guidanceForm.source} onChange={(e) => setGuidanceForm((p) => ({ ...p, source: e.target.value }))} className="btn" required />
          <button type="submit" className="btn btn-primary">Publish Guidance</button>
        </form>
      </section>

      <section className="card">
        <h2>{t('admin.updateRule')}</h2>
        <form onSubmit={submitRule} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input placeholder="Parameter (e.g. ph)" value={ruleForm.parameter} onChange={(e) => setRuleForm((p) => ({ ...p, parameter: e.target.value }))} className="btn" required />
          <input type="number" step="any" placeholder="Low" value={ruleForm.low} onChange={(e) => setRuleForm((p) => ({ ...p, low: e.target.value }))} className="btn" required />
          <input type="number" step="any" placeholder="High" value={ruleForm.high} onChange={(e) => setRuleForm((p) => ({ ...p, high: e.target.value }))} className="btn" required />
          <input placeholder="Source (required)" value={ruleForm.source} onChange={(e) => setRuleForm((p) => ({ ...p, source: e.target.value }))} className="btn" required />
          <button type="submit" className="btn btn-primary">Save Rule</button>
        </form>
      </section>
    </main>
  );
}
