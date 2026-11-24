import { staffFetch } from '../api/staffSession';

import { useState, useEffect, useRef, useCallback } from 'react';

function AvailableBookings({ staffInfo }) {
  const pendingRef = useRef(new Set());
  const [pending, setPending] = useState({});
  const [error, setError] = useState('');
  const [bookings, setBookings]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

 const loadAvailableBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await staffFetch(`${process.env.REACT_APP_API_URL}/api/bookings/available?instructorId=${staffInfo.staffId}`);
      const data = await res.json();
      if (res.ok) setBookings(data);
      else setError(data.message || 'Unable to load bookings.');
    } catch (e) { setError('Unable to load bookings. Please refresh.'); }
    finally { setLoading(false); }
  }, [staffInfo.staffId]);
  useEffect(() => {
    loadAvailableBookings();
    let interval;
    if (autoRefresh) interval = setInterval(loadAvailableBookings, 30000);
    return () => { if (interval) clearInterval(interval); };
  }, [autoRefresh, loadAvailableBookings]);


  const handleDecision = async (bookingId, action) => {
    if (pendingRef.current.has(bookingId)) return;
    pendingRef.current.add(bookingId);
    setPending(previous => ({ ...previous, [bookingId]: true }));
    setError('');
    try {
      const res = await staffFetch(`${process.env.REACT_APP_API_URL}/api/bookings/${action}/${bookingId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instructorId: staffInfo.staffId }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.message || 'Unable to update booking.');
      await loadAvailableBookings();
    } catch { setError('Connection error. Refresh to check the booking status before retrying.'); }
    finally {
      pendingRef.current.delete(bookingId);
      setPending(previous => ({ ...previous, [bookingId]: false }));
    }
  };

  return (
    <div className="available-bookings-section">

      <h3>Today’s booking requests</h3>
      {error && <p role="alert">{error}</p>}
      {/* Controls */}
      <div className="bookings-controls">
        <button className="btn-refresh" onClick={loadAvailableBookings} disabled={loading}>
          <i className={`fa-solid ${loading ? 'fa-spinner fa-spin' : 'fa-rotate-right'}`}></i>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
        <label className="auto-refresh-checkbox">
          <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />
          <span>Auto-refresh every 30s</span>
        </label>
      </div>

      {/* List */}
      {bookings.length === 0 ? (
        <div className="no-bookings">
          <i className="fa-solid fa-box-open"></i>
          <h3>No available bookings</h3>
          <p>Check back later for new booking requests</p>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => {
            const lessonDate = new Date(booking.lessonDate);
            const isRecent   = booking.hoursAgo < 24;
            return (
              <div key={booking.bookingId} className="booking-item">
                {isRecent && <span className="new-badge">NEW</span>}

                <div className="booking-main-info">
                  <h3>{booking.customerName}</h3>
                  <p className="booking-phone">
                    <i className="fa-solid fa-phone"></i> {booking.customerPhone}
                  </p>
                </div>

                <div className="booking-details-grid">
                  <div className="booking-detail-item">
                    <span className="detail-label">Date</span>
                    <span className="detail-value">
                      {lessonDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <div className="booking-detail-item">
                    <span className="detail-label">Time</span>
                    <span className="detail-value">{booking.startTime} – {booking.endTime}</span>
                  </div>
                  <div className="booking-detail-item">
                    <span className="detail-label">Posted</span>
                    <span className="detail-value">
                      {booking.hoursAgo < 1 ? 'Just now' : `${booking.hoursAgo}h ago`}
                    </span>
                  </div>
                </div>

                <div className="booking-actions">
                  <button className="accept-booking-btn" disabled={pending[booking.bookingId]} onClick={() => handleDecision(booking.bookingId, 'accept')}>
                    <i className="fa-solid fa-circle-check"></i> Accept Booking
                  </button>
                  <button className="cancel-booking-btn" disabled={pending[booking.bookingId]} onClick={() => handleDecision(booking.bookingId, 'reject')}>
                    Reject Booking
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AvailableBookings;