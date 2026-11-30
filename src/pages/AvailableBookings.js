import { staffFetch } from '../api/staffSession';
import { useState, useEffect, useRef, useCallback } from 'react';

export default function AvailableBookings({ staffInfo, view = 'today' }) {
  const busy = useRef(new Set());
  const sequence = useRef(0);
  const [pending, setPending] = useState({});
  const [error, setError] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const request = ++sequence.current;
    setLoading(true); setError('');
    try {
      const response = await staffFetch(`${process.env.REACT_APP_API_URL}/api/bookings/instructor/${staffInfo.staffId}?view=${view}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      if (request === sequence.current) setBookings(data);
    } catch (e) { if (request === sequence.current) setError(e.message || 'Unable to load bookings. Please refresh.'); }
    finally { if (request === sequence.current) setLoading(false); }
  }, [staffInfo.staffId, view]);
  const cancelPendingLoads = useCallback(() => { sequence.current += 1; }, []);
  useEffect(() => {
    setBookings([]); load();
    const timer = setInterval(load, 30000);
    return () => { clearInterval(timer); cancelPendingLoads(); };
  }, [load, cancelPendingLoads]);
  const decide = async (id, action) => {
    if (busy.current.has(id)) return;
    if (action === 'instructor-cancel' && !window.confirm('Cancel this booking and return one slot to the learner?')) return;
    busy.current.add(id); setPending(p => ({ ...p, [id]: true })); setError('');
    try {
      const response = await staffFetch(`${process.env.REACT_APP_API_URL}/api/bookings/${action}/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      await load();
    } catch (e) { setError(e.message || 'Update could not be confirmed. Refresh before retrying.'); }
    finally { busy.current.delete(id); setPending(p => ({ ...p, [id]: false })); }
  };
  const titles = { today: 'Today', upcoming: 'Upcoming', past: 'Past', archive: 'Archive' };
  return <section className="available-bookings-section">
    <h2>{titles[view]} bookings</h2>
    {view === 'past' && <p>Earlier dates in the current calendar month.</p>}
    {view === 'archive' && <p>Previous months. All records and original statuses are preserved.</p>}
    <button onClick={load} disabled={loading}>{loading ? 'Loading…' : 'Refresh'}</button>
    {error && <p role="alert">{error}</p>}
    {!loading && !error && bookings.length === 0 && <p>No bookings in this view.</p>}
    <div className="bookings-list">{bookings.map(booking => <article key={booking.bookingId} className="booking-item">
      <h3>{booking.customerName}</h3>
      <p>{booking.lessonDate.slice(0, 10)} · {booking.startTime.slice(0, 5)}–{booking.endTime.slice(0, 5)} (South African time)</p>
      <p>Status: <strong>{booking.status === 'booked' ? 'Pending' : booking.status}</strong></p>
      <p>{booking.customerPhone}</p>
      {view === 'today' && booking.status === 'booked' && <div className="booking-actions">
        <button className="accept-booking-btn" disabled={pending[booking.bookingId]} onClick={() => decide(booking.bookingId, 'accept')}>Accept Booking</button>
        <button className="cancel-booking-btn" disabled={pending[booking.bookingId]} onClick={() => decide(booking.bookingId, 'reject')}>Reject Booking</button>
      </div>}
      {['today', 'upcoming'].includes(view) && ['accepted', 'confirmed'].includes(booking.status) && <button className="cancel-booking-btn" disabled={pending[booking.bookingId]} onClick={() => decide(booking.bookingId, 'instructor-cancel')}>Cancel Booking</button>}
    </article>)}</div>
  </section>;
}
