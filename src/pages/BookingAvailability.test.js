import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import BookingAvailability from './BookingAvailability';
import { staffFetch } from '../api/staffSession';
jest.mock('../api/staffSession', () => ({ staffFetch: jest.fn() }));
const result = data => Promise.resolve({ ok: true, json: async () => data });
test('slot changes save the selected date/time only; another date loads its own settings', async () => {
  staffFetch.mockImplementation((url, options) => {
    if (options) return result(JSON.parse(options.body));
    const date = url.includes('date=2026-11-28') ? '2026-11-28' : '2026-11-27';
    return result({ date, dates: ['2026-11-27', '2026-11-28'], slots: [{ time: '09:00', enabled: true }, { time: '09:30', enabled: true }] });
  });
  render(<BookingAvailability staffId={2} />);
  fireEvent.click(await screen.findByRole('switch', { name: '09:00 on 2026-11-27' }));
  await waitFor(() => expect(screen.getByRole('switch', { name: '09:00 on 2026-11-27' })).toHaveAttribute('aria-checked', 'false'));
  expect(screen.getByRole('switch', { name: '09:30 on 2026-11-27' })).toHaveAttribute('aria-checked', 'true');
  expect(JSON.parse(staffFetch.mock.calls.find(call => call[1])[1].body)).toEqual({ date: '2026-11-27', time: '09:00', enabled: false });
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '2026-11-28' } });
  expect(await screen.findByRole('switch', { name: '09:00 on 2026-11-28' })).toHaveAttribute('aria-checked', 'true');
});
