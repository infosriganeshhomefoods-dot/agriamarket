import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../i18n/index.js';
import Insurance from './Insurance.jsx';
import { api } from '../api/client.js';

vi.mock('../api/client.js', () => ({
  api: {
    post: vi.fn(),
    get: vi.fn()
  }
}));

describe('Insurance page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('T16 & T17: shows field error for missing area, allows typing when voice unsupported, and never shows submitted', async () => {
    api.post.mockResolvedValue({ data: { id: 'd1', status: 'ready' } });
    api.get.mockResolvedValue({
      data: {
        draft: { _id: 'd1', crop: 'Paddy', season: 'kharif', year: 2026, areaAcres: 2, village: 'Tenali', surveyNumber: '12/A' },
        officialPortalUrl: 'https://pmfby.gov.in'
      }
    });

    const { container } = render(
      <MemoryRouter>
        <Insurance />
      </MemoryRouter>
    );

    // T17: Click Speak when SpeechRecognition is absent -> shows fallback and typing still works
    const speakButtons = screen.getAllByRole('button', { name: 'మాట్లాడండి' });
    fireEvent.click(speakButtons[0]);
    expect(screen.getByRole('status')).toBeInTheDocument();

    const textInputs = container.querySelectorAll('input[type="text"]');
    fireEvent.change(textInputs[0], { target: { value: '12/A' } });
    fireEvent.change(textInputs[1], { target: { value: 'Tenali' } });
    const dateInput = container.querySelector('input[type="date"]');
    fireEvent.change(dateInput, { target: { value: '2026-07-01' } });

    // T16: Missing areaAcres shows field error
    fireEvent.click(screen.getByRole('button', { name: 'బీమా సారాంశం సిద్ధం చేయండి' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Fill areaAcres and submit -> shows not yet submitted notice
    const numInput = container.querySelector('input[type="number"]');
    fireEvent.change(numInput, { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'బీమా సారాంశం సిద్ధం చేయండి' }));

    expect(await screen.findByText('మీ వివరాలు సిద్ధంగా ఉన్నాయి. దరఖాస్తు ఇంకా సమర్పించబడలేదు.')).toBeInTheDocument();
  });
});
