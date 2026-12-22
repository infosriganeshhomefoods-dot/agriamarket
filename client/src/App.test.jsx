import { render, screen, fireEvent } from '@testing-library/react';
import './i18n/index.js';
import App from './App.jsx';
import { api } from './api/client.js';

vi.mock('./api/client.js', () => ({
  api: {
    get: vi.fn(() => Promise.resolve({ data: { status: 'ok' } })),
    interceptors: { request: { use: vi.fn() } }
  },
  setToken: vi.fn(),
  getToken: vi.fn()
}));

describe('App Landing and i18n', () => {
  it('renders Telugu by default and switches to English', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'అగ్రిమార్కెట్ ఇంటెలిజెన్స్ AI' })).toBeInTheDocument();
    expect(await screen.findByText('సర్వర్ సిద్ధంగా ఉంది')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByRole('heading', { name: 'AgriMarket Intelligence AI' })).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/api/health');
  });
});
