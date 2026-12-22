import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Register() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('farmer');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consent) {
      setErrorMsg(t('auth.consentRequired'));
      setStatus('error');
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    try {
      await api.post('/api/auth/register', { name, phone, password, role, consent: true });
      setStatus('success');
      navigate('/login');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('auth.registerError'));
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
        <h1 style={{ marginTop: 0 }}>{t('register')}</h1>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('auth.role')}</span>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="btn">
              <option value="farmer">{t('auth.farmer')}</option>
              <option value="buyer">{t('auth.buyer')}</option>
            </select>
          </label>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('auth.name')}</span>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="btn" required />
          </label>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('auth.phone')}</span>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="btn" required />
          </label>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('auth.password')}</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="btn" required />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>{t('auth.consentNotice')}</span>
          </label>
          {status === 'error' && <p role="alert" style={{ color: 'var(--danger)' }}>{errorMsg}</p>}
          <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
            {status === 'loading' ? t('auth.submitting') : t('register')}
          </button>
        </form>
      </section>
    </main>
  );
}
