import { render, screen } from '@testing-library/react';
import AvailableBookings from './AvailableBookings';
import { staffFetch } from '../api/staffSession';
jest.mock('../api/staffSession', () => ({ staffFetch: jest.fn() }));
beforeEach(() => staffFetch.mockResolvedValue({ ok: true, json: async () => [{ bookingId: 1, customerName: 'Demo Learner', lessonDate: '2026-11-26', startTime: '09:00:00', endTime: '09:30:00', status: 'booked' }] }));
test('today shows decisions on pending bookings', async () => {
  render(<AvailableBookings staffInfo={{staffId:2}} view="today" />);
  expect(await screen.findByRole('button', {name:'Accept Booking'})).toBeEnabled();
  expect(screen.getByRole('button', {name:'Reject Booking'})).toBeEnabled();
});
test.each(['upcoming','past','archive'])('%s preserves status but offers no pending decisions', async view => {
  render(<AvailableBookings staffInfo={{staffId:2}} view={view} />);
  expect(await screen.findByText('Pending')).toBeInTheDocument();
  expect(screen.queryByRole('button', {name:'Accept Booking'})).not.toBeInTheDocument();
  expect(staffFetch).toHaveBeenCalledWith(expect.stringContaining('?view='+view));
});
