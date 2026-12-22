import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function BuyerProfile() {
  const { t, i18n } = useTranslation();
  const [profile, setProfile] = useState(null);
  const [company, setCompany] = useState('');
  const [licenceRef, setLicenceRef] = useState('');
  const [cropsWanted, setCropsWanted] = useState('Tomato');
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadProfile = useCallback(async () => {
    setStatus('loading');
    try {
      const res = await api.get('/api/buyers/me');
      setProfile(res.data);
      setStatus('success');
    } catch (err) {
      if (err.response?.status === 404) {
        setStatus('empty');
      } else {
        setErrorMsg(t('buyer.loadError'));
        setStatus('error');
      }
    }
  }, [t]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/buyers', {
        company,
        licenceRef,
        cropsWanted: cropsWanted.split(',').map((s) => s.trim()).filter(Boolean)
      });
      setProfile(res.data);
      setStatus('success');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('buyer.submitError'));
      setStatus('error');
    }
  };

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Link to="/" className="btn">{t('backHome')}</Link>
        <Link to="/buyer/requirements" className="btn">{t('buyer.requirementsTitle')}</Link>
        <button type="button" className="btn" onClick={() => i18n.changeLanguage(i18n.language === 'te' ? 'en' : 'te')}>
          {i18n.language === 'te' ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <section className="card">
        <h1 style={{ marginTop: 0 }}>{t('buyer.profileTitle')}</h1>
        {status === 'loading' && <p>{t('buyer.loading')}</p>}
        {status === 'error' && (
          <div role="alert">
            <p>{errorMsg}</p>
            <button type="button" className="btn" onClick={loadProfile}>{t('retry')}</button>
          </div>
        )}
        {profile && (
          <div>
            <p><strong>{profile.company}</strong></p>
            <p>{t('buyer.verificationStatus')}: {profile.verified ? t('buyer.verified') : t('buyer.pending')}</p>
            {profile.rejectionReason && <p style={{ color: 'var(--danger)' }}>{profile.rejectionReason}</p>}
          </div>
        )}
        {status === 'empty' && (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label>
              <span style={{ display: 'block', fontWeight: 600 }}>{t('buyer.company')}</span>
              <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="btn" required />
            </label>
            <label>
              <span style={{ display: 'block', fontWeight: 600 }}>{t('buyer.licence')}</span>
              <input type="text" value={licenceRef} onChange={(e) => setLicenceRef(e.target.value)} className="btn" />
            </label>
            <label>
              <span style={{ display: 'block', fontWeight: 600 }}>{t('buyer.cropsWanted')}</span>
              <input type="text" value={cropsWanted} onChange={(e) => setCropsWanted(e.target.value)} className="btn" />
            </label>
            <button type="submit" className="btn btn-primary">{t('buyer.submitProfile')}</button>
          </form>
        )}
      </section>
    </main>
  );
}
