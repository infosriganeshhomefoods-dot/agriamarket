import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../api/client.js';

export default function Devices() {
  const { t, i18n } = useTranslation();
  const [name, setName] = useState('');
  const [createdKey, setCreatedKey] = useState(null);
  const [devices, setDevices] = useState([]);
  const [readings, setReadings] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadDevices = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await api.get('/api/iot/devices');
      const items = res.data?.items || [];
      setDevices(items);
      setStatus(items.length === 0 ? 'empty' : 'success');
    } catch {
      setErrorMsg(t('devices.loadError'));
      setStatus('error');
    }
  }, [t]);

  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/iot/devices', { name });
      setCreatedKey(res.data);
      setName('');
      await loadDevices();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('devices.addError'));
      setStatus('error');
    }
  };

  const handleRevoke = async (id) => {
    try {
      await api.delete(`/api/iot/devices/${id}`);
      await loadDevices();
    } catch {
      setErrorMsg(t('devices.revokeError'));
    }
  };

  const loadReadings = async (id) => {
    setSelectedId(id);
    try {
      const res = await api.get(`/api/iot/devices/${id}/readings`);
      setReadings(res.data?.items || []);
    } catch {
      setReadings([]);
    }
  };

  const isOffline = (lastSeenAt) => {
    if (!lastSeenAt) return true;
    return Date.now() - new Date(lastSeenAt).getTime() > 30 * 60 * 1000;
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
        <h1 style={{ marginTop: 0 }}>{t('devices.title')}</h1>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder={t('devices.namePlaceholder')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="btn"
            required
          />
          <button type="submit" className="btn btn-primary">{t('devices.addBtn')}</button>
        </form>

        {createdKey && (
          <div role="status" className="card" style={{ marginTop: 12, background: '#fef3c7' }}>
            <strong>{t('devices.keyOnceTitle')}</strong>
            <p>ID: <code>{createdKey.id}</code></p>
            <p>Key: <code>{createdKey.deviceKey}</code></p>
          </div>
        )}
      </section>

      {status === 'loading' && <p>{t('devices.loading')}</p>}
      {status === 'error' && (
        <div role="alert" className="card">
          <p>{errorMsg}</p>
          <button type="button" className="btn" onClick={loadDevices}>{t('retry')}</button>
        </div>
      )}
      {status === 'empty' && <section className="card"><p>{t('devices.empty')}</p></section>}

      {devices.map((d) => (
        <section key={d._id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong>{d.name}</strong>{' '}
              <span>({!d.active ? t('devices.revoked') : isOffline(d.lastSeenAt) ? t('devices.offline') : t('devices.online')})</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn" onClick={() => loadReadings(d._id)}>{t('devices.viewChart')}</button>
              {d.active && (
                <button type="button" className="btn" onClick={() => handleRevoke(d._id)}>{t('devices.revoke')}</button>
              )}
            </div>
          </div>
        </section>
      ))}

      {selectedId && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{t('devices.chartTitle')}</h2>
          {readings.length === 0 ? (
            <p>{t('devices.noReadings')}</p>
          ) : (
            <>
              <p>
                {t('devices.latest')}: Moisture {readings[readings.length - 1].moisture}%, Temp {readings[readings.length - 1].temp}°C, Humidity {readings[readings.length - 1].humidity}%
              </p>
              <div style={{ width: '100%', height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={readings.map((r) => ({ ...r, time: String(r.at).slice(11, 16) }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="moisture" stroke="#1f6f3d" name="Moisture %" />
                    <Line type="monotone" dataKey="temp" stroke="#b42318" name="Temp C" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
