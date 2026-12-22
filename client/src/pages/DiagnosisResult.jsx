import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';

export default function DiagnosisResult() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const result = location.state?.result || null;
  const retestWarning = location.state?.retestWarning || result?.retestRecommended;

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Link to="/health/soil" className="btn">{t('soil.title')}</Link>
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
        <h1 style={{ marginTop: 0 }}>{t('diagnosis.title')}</h1>
        <p role="note" style={{ color: 'var(--danger)', fontWeight: 600 }}>
          {t('diagnosis.notConfirmedNotice')}
        </p>

        {!result ? (
          <p>{t('diagnosis.empty')}</p>
        ) : (
          <>
            {retestWarning && (
              <p role="alert" style={{ color: 'var(--danger)' }}>
                {t('soil.retestWarning')}
              </p>
            )}

            <h2>{t('diagnosis.causesTitle')}</h2>
            {result.causes?.length ? (
              <ul>
                {result.causes.map((c, idx) => (
                  <li key={idx}>
                    <strong>{c.cause}</strong> — {c.evidence}
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t('diagnosis.noCauses')}</p>
            )}

            <h2>{t('diagnosis.missingTitle')}</h2>
            {result.missingData?.length ? (
              <ul>
                {result.missingData.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            ) : (
              <p>{t('diagnosis.noMissing')}</p>
            )}
          </>
        )}
      </section>
    </main>
  );
}
