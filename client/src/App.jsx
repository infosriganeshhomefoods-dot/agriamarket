import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Landing from './pages/Landing.jsx';
import Market from './pages/Market.jsx';
import LeafCheck from './pages/LeafCheck.jsx';
import Soil from './pages/Soil.jsx';
import DiagnosisResult from './pages/DiagnosisResult.jsx';

function NotFound() {
  const { t } = useTranslation();
  return (
    <main className="container">
      <section className="card">
        <h1>{t('notFound')}</h1>
        <Link to="/" className="btn btn-primary">{t('backHome')}</Link>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/market" element={<Market />} />
        <Route path="/health/leaf" element={<LeafCheck />} />
        <Route path="/health/soil" element={<Soil />} />
        <Route path="/health/result" element={<DiagnosisResult />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
