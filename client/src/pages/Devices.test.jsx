import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../i18n/index.js';
import Devices from './Devices.jsx';
import { api } from '../api/client.js';

vi.mock('../api/client.js', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn()
  }
}));

describe('Devices page', () => {
  it('adds device, shows key once, and displays offline status', async () => {
    api.get.mockResolvedValue({
      data: { items: [{ _id: 'dev1', name: 'Plot 1', active: true, lastSeenAt: null }] }
    });
    api.post.mockResolvedValue({
      data: { id: 'dev1', name: 'Plot 1', deviceKey: 'secret-key-once' }
    });

    render(
      <MemoryRouter>
        <Devices />
      </MemoryRouter>
    );

    expect(await screen.findByText(/Plot 1/)).toBeInTheDocument();
    expect(screen.getByText(/ఆఫ్‌లైన్/)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('పరికరం పేరు (ఉదా. పొలం 1)'), { target: { value: 'Plot 1' } });
    fireEvent.click(screen.getByRole('button', { name: 'పరికరం జోడించండి' }));

    expect(await screen.findByText('secret-key-once')).toBeInTheDocument();
  });
});
