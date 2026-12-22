import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Storage() {
  const { t, i18n } = useTranslation();
  const [district, setDistrict] = useState('');
  const [type, setType] = useState('');
  const [coords, setCoords] = useState(null);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadStorage = useCallback(async (overrideCoords = coords) => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const params = {};
      if (district) params.district = district;
      if (type) params.type = type;
      if (overrideCoords) {
        params.lat = overrideCoords.lat;
        params.lng = overrideCoords.lng;
      }
      const res = await api.get('/api/storage/nearby', { params });
      const list = res.data?.items || [];
      setItems(list);
      setStatus(list.length === 0 ? 'empty' : 'success');
    } catch {
      setErrorMsg(t('storage.loadError'));
      setStatus('error');
    }
  }, [coords, district, type, t]);

  useEffect(() => {
    loadStorage();
  }, [loadStorage]);

  const useMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg(t('storage.geoUnsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(next);
        loadStorage(next);
      },
      () => {
        setErrorMsg(t('storage.geoDenied'));
      }
    );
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
        <h1 style={{ marginTop: 0 }}>{t('storage.title')}</h1>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={useMyLocation}>
            {t('storage.useLocation')}
          </button>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('storage.districtLabel')}</span>
            <input type="text" value={district} onChange={(e) => setDistrict(e.target.value)} className="btn" placeholder="Annamayya / Guntur" />
          </label>
          <label>
            <span style={{ display: 'block', fontWeight: 600 }}>{t('storage.typeLabel')}</span>
            <select value={type} onChange={(e) => setType(e.target.value)} className="btn">
              <option value="">All</option>
              <option value="cold">Cold</option>
              <option value="warehouse">Warehouse</option>
              <option value="other">Other</option>
            </select>
          </label>
          <button type="button" className="btn" onClick={() => loadStorage()}>{t('storage.searchBtn')}</button>
        </div>
      </section>

      {status === 'loading' && <p>{t('storage.loading')}</p>}
      {status === 'error' && (
        <div role="alert" className="card">
          <p>{errorMsg}</p>
          <button type="button" className="btn" onClick={() => loadStorage()}>{t('retry')}</button>
        </div>
      )}
      {status === 'empty' && <section className="card"><p>{t('storage.empty')}</p></section>}

      {items.map((s) => (
        <section key={s.id} className="card">
          <h2 style={{ marginTop: 0 }}>{s.name} ({s.type})</h2>
          <p>{s.district} — {s.distanceKm !== null ? `${s.distanceKm} km` : ''}</p>
          <p>{t('storage.contactLabel')}: {s.contact}</p>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            {t('storage.verifiedDate')}: {s.verifiedAt ? String(s.verifiedAt).slice(0, 10) : '-'} | {s.capacityNote}
          </p>
        </section>
      ))}
    </main>
  );
}
