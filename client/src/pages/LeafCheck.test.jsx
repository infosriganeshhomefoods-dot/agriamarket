import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../i18n/index.js';
import LeafCheck from './LeafCheck.jsx';
import { api } from '../api/client.js';

vi.mock('../api/client.js', () => ({
  api: {
    post: vi.fn()
  }
}));

describe('LeafCheck page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows photo tips and renders uncertain result with officer advice', async () => {
    api.post.mockResolvedValue({
      data: {
        label: 'uncertain',
        confidence: 0.48,
        uncertain: true,
        advice: 'Not sure: retake the photo or contact an agriculture officer.'
      }
    });

    const { container } = render(
      <MemoryRouter>
        <LeafCheck />
      </MemoryRouter>
    );

    expect(screen.getByText('మంచి ఫోటో కోసం సూచనలు')).toBeInTheDocument();
    const input = container.querySelector('input[type="file"]');
    const file = new File(['img'], 'leaf.jpg', { type: 'image/jpeg' });
    fireEvent.change(input, { target: { files: [file] } });

    fireEvent.click(screen.getByRole('button', { name: 'ఆకును పరీక్షించండి' }));
    expect(await screen.findByText(/48%/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
