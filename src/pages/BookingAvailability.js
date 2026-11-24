import { staffFetch } from '../api/staffSession';
import { useEffect, useState, useRef } from 'react';

export default function BookingAvailability({ staffId }) {
  const [enabled, setEnabled] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef(false);
  const url = `${process.env.REACT_APP_API_URL}/api/staff/${staffId}/booking-availability`;
  useEffect(() => {
    let active = true;
    staffFetch(url).then(async response => {
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (active) setEnabled(data.enabled);
    }).catch(() => { if (active) setMessage('Could not load booking availability. Refresh to try again.'); });
    return () => { active = false; };
  }, [url]);
  const toggle = async () => {
    if (pending.current || enabled === null) return;
    pending.current = true;
    setSaving(true);
    setMessage('');
    try {
      const response = await staffFetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: !enabled }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setEnabled(data.enabled);
      setMessage('Setting saved.');
    } catch { setMessage('Save could not be confirmed. Refresh to check the saved setting.'); }
    finally { pending.current = false; setSaving(false); }
  };
  return <section className="booking-availability-control" aria-label="Booking availability">
    <div><strong>New lesson bookings</strong><p>OFF prevents new bookings for your vehicles. Existing bookings remain.</p></div>
    <button type="button" role="switch" aria-checked={enabled === true} aria-label="Allow new lesson bookings" disabled={enabled === null || saving} onClick={toggle} className={enabled ? 'availability-on' : 'availability-off'}>
      {saving ? 'Saving…' : enabled === null ? 'Loading…' : enabled ? 'ON' : 'OFF'}
    </button>
    <span role="status">{message}</span>
  </section>;
}
