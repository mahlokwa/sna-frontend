import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import BookingAvailability from './pages/BookingAvailability';
import AvailableBookings from './pages/AvailableBookings';

afterEach(() => { jest.restoreAllMocks(); });

test('loads the saved OFF setting and saves ON without requiring another action', async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ date: '2026-11-27', dates: ['2026-11-27'], slots: [{time:'09:00', enabled:false}] }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ date: '2026-11-27', time:'09:00', enabled:true }) });
  render(<BookingAvailability staffId={7} />);
  const toggle = await screen.findByRole('switch');
  await waitFor(() => expect(toggle).toHaveTextContent('OFF'));
  fireEvent.click(toggle);
  await waitFor(() => expect(toggle).toHaveTextContent('ON'));
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ date: '2026-11-27', time:'09:00', enabled:true });
  expect(toggle).toHaveAttribute('aria-checked', 'true');
});

test.each(['Accept', 'Reject'])('%s works independently and disables both decisions during submission', async action => {
  let finish;
  const booking = { bookingId: 3, customerName: 'Test Learner', lessonDate: '2026-11-24', startTime: '07:00', endTime: '07:30', hoursAgo: 1, status: 'booked' };
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => [booking] })
    .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }))
    .mockResolvedValueOnce({ ok: true, json: async () => [] });
  render(<AvailableBookings staffInfo={{ staffId: 7 }} />);
  const accept = await screen.findByRole('button', { name: /Accept Booking/ });
  const reject = screen.getByRole('button', { name: /Reject Booking/ });
  fireEvent.click(action === 'Accept' ? accept : reject);
  expect(accept).toBeDisabled();
  expect(reject).toBeDisabled();
  expect(fetch.mock.calls[1][0]).toContain(`/${action.toLowerCase()}/3`);
  finish({ ok: true, json: async () => ({ status: action === 'Accept' ? 'accepted' : 'rejected' }) });
  await waitFor(() => expect(screen.queryByText('Test Learner')).not.toBeInTheDocument());
});
