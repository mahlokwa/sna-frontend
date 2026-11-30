import { staffFetch } from '../api/staffSession';
import { useEffect, useState, useRef } from 'react';

export default function BookingAvailability({ staffId }) {
  const [date, setDate] = useState('');
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef(false);
  const url = `${process.env.REACT_APP_API_URL}/api/staff/${staffId}/booking-availability`;
  useEffect(() => {
    let active = true;
    setData(null); setMessage('');
    staffFetch(`${url}${date ? `?date=${date}` : ''}`).then(async response => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      if (active) setData(result);
    }).catch(error => { if (active) setMessage(error.message || 'Could not load availability. Refresh to try again.'); });
    return () => { active = false; };
  }, [url, date]);
  const toggle = async slot => {
    if (pending.current || !data) return;
    pending.current = true; setSaving(true); setMessage('');
    try {
      const response = await staffFetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: data.date, time: slot.time, enabled: !slot.enabled }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setData(previous => ({ ...previous, slots: previous.slots.map(s => s.time === result.time ? { ...s, enabled: result.enabled } : s) }));
      setMessage(`${result.time} saved ${result.enabled ? 'ON' : 'OFF'}.`);
    } catch (error) { setMessage(`${error.message || 'Save could not be confirmed.'} Refresh to check the saved setting.`); }
    finally { pending.current = false; setSaving(false); }
  };
  return <section className="slot-availability" aria-label="Lesson slot availability">
    <h2>Lesson slot availability</h2>
    <p>Choose a date, then switch individual slots ON or OFF. Changes save automatically. Existing bookings stay unchanged. All dates and times are South African.</p>
    {data && <>
      <label>Lesson date <select value={data.date} disabled={saving} onChange={event => setDate(event.target.value)}>
        {data.dates.map(value => <option key={value} value={value}>{value}</option>)}
      </select></label>
      <div className="slot-switch-grid">{data.slots.map(slot => <button key={slot.time} type="button" role="switch" aria-checked={slot.enabled} aria-label={`${slot.time} on ${data.date}`} disabled={saving} onClick={() => toggle(slot)} className={slot.enabled ? 'availability-on' : 'availability-off'}>
        {slot.time} — {slot.enabled ? 'ON' : 'OFF'}
      </button>)}</div>
    </>}
    {!data && !message && <p>Loading slots…</p>}
    <p role="status">{saving ? 'Saving…' : message}</p>
  </section>;
}
