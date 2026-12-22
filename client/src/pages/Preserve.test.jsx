import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../i18n/index.js';
import Preserve from './Preserve.jsx';

vi.mock('../api/client.js', () => ({
  api: {
    get: vi.fn(() => Promise.resolve({
      data: {
        crop: 'Tomato',
        harvestSign: 'Mature green',
        preservation: 'Shade crates',
        source: 'ICAR-IIHR'
      }
    })),
    post: vi.fn(() => Promise.resolve({
      data: {
        storeGain: 3800,
        recommendation: 'store',
        warning: 'Price forecast covers 7 days only; do not use it to advise long-term storage.'
      }
    }))
  }
}));

describe('Preserve page', () => {
  it('shows published guidance with source and store-or-sell >7 day warning', async () => {
    render(
      <MemoryRouter>
        <Preserve />
      </MemoryRouter>
    );

    expect(await screen.findByText(/ICAR-IIHR/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'లెక్కించండి' }));
    expect(await screen.findByText(/₹3800/)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('7 days');
  });
});
