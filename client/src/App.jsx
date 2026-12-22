import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthProvider } from './context/AuthContext.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Market from './pages/Market.jsx';
import LeafCheck from './pages/LeafCheck.jsx';
import Soil from './pages/Soil.jsx';
import DiagnosisResult from './pages/DiagnosisResult.jsx';
import Sell from './pages/Sell.jsx';
import Offers from './pages/Offers.jsx';
import Profit from './pages/Profit.jsx';
import BuyerProfile from './pages/BuyerProfile.jsx';
import BuyerRequirements from './pages/BuyerRequirements.jsx';
import AdminBuyers from './pages/AdminBuyers.jsx';
import Preserve from './pages/Preserve.jsx';
import Storage from './pages/Storage.jsx';
import AdminContent from './pages/AdminContent.jsx';
import Insurance from './pages/Insurance.jsx';
import Devices from './pages/Devices.jsx';
import FarmerDashboard from './pages/FarmerDashboard.jsx';
import AdminMonitoring from './pages/AdminMonitoring.jsx';
import Settings from './pages/Settings.jsx';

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
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/market" element={<Market />} />
          <Route path="/health/leaf" element={<LeafCheck />} />
          <Route path="/health/soil" element={<Soil />} />
          <Route path="/health/result" element={<DiagnosisResult />} />
          <Route path="/sell" element={<Sell />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/profit" element={<Profit />} />
          <Route path="/buyer/profile" element={<BuyerProfile />} />
          <Route path="/buyer/requirements" element={<BuyerRequirements />} />
          <Route path="/admin/buyers" element={<AdminBuyers />} />
          <Route path="/preserve" element={<Preserve />} />
          <Route path="/storage" element={<Storage />} />
          <Route path="/admin/content" element={<AdminContent />} />
          <Route path="/insurance" element={<Insurance />} />
          <Route path="/devices" element={<Devices />} />
          <Route path="/farmer" element={<FarmerDashboard />} />
          <Route path="/admin/monitoring" element={<AdminMonitoring />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
