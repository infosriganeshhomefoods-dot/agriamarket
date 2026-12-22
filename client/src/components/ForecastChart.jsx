import {
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { useTranslation } from 'react-i18next';

export default function ForecastChart({ history = [], forecastDays = [] }) {
  const { t } = useTranslation();

  const chartData = [
    ...history.map((h) => ({
      date: String(h.date).slice(0, 10),
      historyPrice: h.modalPrice,
      arrivals: h.arrivals || 0
    })),
    ...forecastDays.map((d) => ({
      date: String(d.date).slice(0, 10),
      mid: d.mid,
      range: [d.low, d.high]
    }))
  ];

  return (
    <div>
      <h3>{t('market.priceAndForecastTitle')}</h3>
      <div style={{ width: '100%', height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Area dataKey="range" fill="#1f6f3d" stroke="none" fillOpacity={0.2} name={t('market.rangeBand')} />
            <Line type="monotone" dataKey="historyPrice" stroke="#1b241d" dot={false} name={t('market.historyLine')} />
            <Line type="monotone" dataKey="mid" stroke="#1f6f3d" strokeWidth={2} name={t('market.forecastMid')} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <h3>{t('market.arrivalsTitle')}</h3>
      <div style={{ width: '100%', height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={history.map((h) => ({ date: String(h.date).slice(0, 10), arrivals: h.arrivals || 0 }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="arrivals" fill="#2e7d32" name={t('market.arrivalsLabel')} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
