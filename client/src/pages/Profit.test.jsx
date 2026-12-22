import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../i18n/index.js';
import Profit from './Profit.jsx';
import { api } from '../api/client.js';

vi.mock('../api/client.js', () => ({
  api: {
    post: vi.fn()
  }
}));

describe('Profit page', () => {
  it('renders side-by-side profit comparison results', async () => {
    api.post.mockResolvedValue({
      data: {
        results: [
          { label: 'Mandi / Intermediary', netIncome: 36000, profit: 6000 },
          { label: 'Direct to Industry', netIncome: 38700, profit: 8700 }
        ]
      }
    });

    render(
      <MemoryRouter>
        <Profit />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'లాభాన్ని పోల్చండి' }));
    expect(await screen.findByText(/₹6000/)).toBeInTheDocument();
    expect(screen.getByText(/₹8700/)).toBeInTheDocument();
  });
});
