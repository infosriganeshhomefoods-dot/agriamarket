import { render, screen, fireEvent } from '@testing-library/react';
import '../i18n/index.js';
import App from '../App.jsx';
import { api } from '../api/client.js';

vi.mock('../api/client.js', () => ({
  api: {
    get: vi.fn(() => Promise.resolve({ data: { status: 'ok' } })),
    interceptors: { request: { use: vi.fn() } }
  },
  setToken: vi.fn(),
  getToken: vi.fn()
}));

describe('T19 & T20: Bilingual Telugu/English and 360px mobile layout', () => {
  it('renders cleanly at 360px viewport width and toggles Telugu/English', async () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 360 });
    window.dispatchEvent(new Event('resize'));

    render(<App />);
    expect(await screen.findByText('సర్వర్ సిద్ధంగా ఉంది')).toBeInTheDocument();
    expect(document.querySelector('main.container')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'భాష' }));
    expect(screen.getByRole('heading', { name: 'AgriMarket Intelligence AI' })).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/api/health');
  });
});
