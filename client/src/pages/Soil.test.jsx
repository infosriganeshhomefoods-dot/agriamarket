import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '../i18n/index.js';
import Soil from './Soil.jsx';
import DiagnosisResult from './DiagnosisResult.jsx';
import { api } from '../api/client.js';

vi.mock('../api/client.js', () => ({
  api: {
    post: vi.fn()
  }
}));

describe('Soil and DiagnosisResult pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('confirms soil report and navigates to DiagnosisResult with not-confirmed notice', async () => {
    api.post.mockImplementation((url) => {
      if (url === '/api/health/soil') {
        return Promise.resolve({ data: { id: 'soil1', retestWarning: true } });
      }
      if (url === '/api/health/analyse') {
        return Promise.resolve({
          data: {
            causes: [{ cause: 'Possible N deficiency', evidence: 'N is 150 kg/ha' }],
            missingData: ['Live IoT soil sensor readings not connected'],
            retestRecommended: true
          }
        });
      }
      return Promise.resolve({ data: {} });
    });

    const { container } = render(
      <MemoryRouter initialEntries={['/health/soil']}>
        <Routes>
          <Route path="/health/soil" element={<Soil />} />
          <Route path="/health/result" element={<DiagnosisResult />} />
        </Routes>
      </MemoryRouter>
    );

    const dateInput = container.querySelector('input[type="date"]');
    fireEvent.change(dateInput, { target: { value: '2022-01-01' } });
    fireEvent.click(screen.getByRole('button', { name: 'విలువలను నిర్ధారించి విశ్లేషించండి' }));

    expect(await screen.findByText(/Possible N deficiency/)).toBeInTheDocument();
    expect(screen.getByRole('note')).toBeInTheDocument();
  });
});
