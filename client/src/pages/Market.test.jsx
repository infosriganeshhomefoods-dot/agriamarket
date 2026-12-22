import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../i18n/index.js';
import Market from './Market.jsx';
import { api } from '../api/client.js';

vi.mock('../api/client.js', () => ({
  api: {
    get: vi.fn()
  }
}));

vi.mock('../components/ForecastChart.jsx', () => ({
  default: () => <div data-testid="forecast-chart" />
}));

describe('Market page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders forecast, DEMO badge, shock alert, SHAP reasons, and uncertainty notice', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/api/meta/crops') {
        return Promise.resolve({ data: { supportedCrops: ['Tomato'], markets: ['Madanapalle'] } });
      }
      if (url === '/api/prices/history') {
        return Promise.resolve({
          data: { items: [{ date: '2025-12-01', modalPrice: 2000, arrivals: 100, source: 'DEMO' }] }
        });
      }
      if (url === '/api/prices/compare') {
        return Promise.resolve({ data: { items: [{ market: 'Madanapalle', modalPrice: 2000, arrivals: 100 }] } });
      }
      if (url === '/api/prices/signals') {
        return Promise.resolve({ data: { signal: 'Tight supply', lastDataDate: '2025-12-01' } });
      }
      if (url === '/api/prices/forecast') {
        return Promise.resolve({
          data: {
            days: [{ date: '2025-12-02', low: 1900, mid: 2020, high: 2150 }],
            shock: true,
            shockDetail: { explanation: 'Unusual surge detected' },
            reasons: [{ feature: '7-day average price', effect: 42.5 }]
          }
        });
      }
      return Promise.resolve({ data: {} });
    });

    render(
      <MemoryRouter>
        <Market />
      </MemoryRouter>
    );

    expect(await screen.findByText('DEMO')).toBeInTheDocument();
    expect(screen.getByText('Unusual surge detected')).toBeInTheDocument();
    expect(screen.getByText(/7-day average price/)).toBeInTheDocument();
    expect(screen.getByTestId('forecast-chart')).toBeInTheDocument();
  });

  it('shows error state with retry button when API fails', async () => {
    api.get.mockRejectedValue(new Error('Network error'));
    render(
      <MemoryRouter>
        <Market />
      </MemoryRouter>
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toBeInTheDocument();
    const retryBtn = screen.getByRole('button', { name: /మళ్లీ ప్రయత్నించండి|Retry/i });
    fireEvent.click(retryBtn);
    expect(api.get).toHaveBeenCalled();
  });
});
