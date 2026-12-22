import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Settings() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { logoutSession } = useAuth();
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('');
  const [mandal, setMandal] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setMsg('');
    try {
      await api.patch('/api/auth/me', {
        ...(name ? { name } : {}),
        ...(district ? { district } : {}),
        ...(mandal ? { mandal } : {}),
        language: i18n.language
      });
      setMsg(t('settings.saved'));
    } catch {
      setErrorMsg(t('settings.saveError'));
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.delete('/api/auth/me', { data: { password: deletePassword } });
      logoutSession();
      navigate('/');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('settings.deleteError'));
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
        <h1 style={{ marginTop: 0 }}>{t('settings.title')}</h1>
        <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input type="text" placeholder={t('auth.name')} value={name} onChange={(e) => setName(e.target.value)} className="btn" />
          <input type="text" placeholder={t('storage.districtLabel')} value={district} onChange={(e) => setDistrict(e.target.value)} className="btn" />
          <input type="text" placeholder={t('settings.mandal')} value={mandal} onChange={(e) => setMandal(e.target.value)} className="btn" />
          <button type="submit" className="btn btn-primary">{t('settings.saveBtn')}</button>
        </form>
        {msg && <p role="status">{msg}</p>}
      </section>

      <section className="card" style={{ borderColor: 'var(--danger)' }}>
        <h2 style={{ marginTop: 0 }}>{t('settings.deleteTitle')}</h2>
        <form onSubmit={handleDelete} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            type="password"
            placeholder={t('auth.password')}
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            className="btn"
            required
          />
          <button type="submit" className="btn" style={{ color: 'var(--danger)' }}>
            {t('settings.deleteBtn')}
          </button>
        </form>
        {errorMsg && <p role="alert" style={{ color: 'var(--danger)' }}>{errorMsg}</p>}
      </section>
    </main>
  );
}
