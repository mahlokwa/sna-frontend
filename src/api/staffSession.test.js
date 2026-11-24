import { saveStaffSession, staffFetch, logoutStaff, clearStaffSession } from './staffSession';

afterEach(() => { clearStaffSession(); jest.restoreAllMocks(); });
test('staff requests attach the session token and preserve JSON headers', async () => {
  global.fetch = jest.fn().mockResolvedValue({ status: 200 });
  saveStaffSession('test-session');
  await staffFetch('/api/staff/1/booking-availability', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{"enabled":false}' });
  expect(fetch.mock.calls[0][1].headers).toEqual({ Authorization: 'Bearer test-session', 'Content-Type': 'application/json' });
});
test('logout revokes the server session and clears local credentials', async () => {
  global.fetch = jest.fn().mockResolvedValue({ status: 204 });
  saveStaffSession('test-session');
  localStorage.setItem('employeeData', '{}');
  await logoutStaff();
  expect(fetch.mock.calls[0][0]).toContain('/api/staff/logout');
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer test-session');
  expect(sessionStorage.getItem('staffSessionToken')).toBeNull();
  expect(localStorage.getItem('employeeData')).toBeNull();
});
