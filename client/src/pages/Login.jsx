import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { loginSession } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await api.post('/api/auth/login', { phone, password });
      loginSession(res.data.token, res.data.role);
      setStatus('success');
      if (res.data.role === 'buyer') navigate('/buyer/profile');
      else if (res.data.role === 'admin') navigate('/admin/buyers');
      else navigate('/sell');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('auth.loginError'));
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
        <h1 style={{ marginTop: 0 }}>{t('login')}</h1>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('auth.phone')}</span>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="btn" required />
          </label>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('auth.password')}</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="btn" required />
          </label>
          {status === 'error' && <p role="alert" style={{ color: 'var(--danger)' }}>{errorMsg}</p>}
          <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
            {status === 'loading' ? t('auth.submitting') : t('login')}
          </button>
        </form>
      </section>
    </main>
  );
}
