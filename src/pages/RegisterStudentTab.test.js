import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RegisterStudentTab from './RegisterStudentTab';
import { staffFetch } from '../api/staffSession';
jest.mock('../api/staffSession', () => ({ staffFetch: jest.fn() }));

beforeEach(() => {
  sessionStorage.clear(); staffFetch.mockReset();
  let sequence = 0;
  Object.defineProperty(window, 'crypto', { configurable: true, value: { randomUUID: jest.fn(() => `12345678-1234-4123-8123-${String(++sequence).padStart(12, '0')}`) } });
  jest.spyOn(window, 'alert').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());
function fill(container) {
  for (const [name, value] of Object.entries({ firstName:'Shared', lastName:'Name', email:'shared@example.test', phone:'0123456789', address:'Test street', licenseType:'code8' })) {
    fireEvent.change(container.querySelector(`[name="${name}"]`), { target: { value } });
  }
}
const success = { ok: true, status:201, json:async () => ({ bookingToken:'CUST-TESTTOKEN' }) };
test('network failure and reload reuse the attempt; confirmed success starts a new attempt', async () => {
  staffFetch.mockRejectedValueOnce(new TypeError('Network error')).mockResolvedValue(success);
  let view = render(<RegisterStudentTab />); fill(view.container);
  fireEvent.submit(view.container.querySelector('form'));
  await waitFor(() => expect(window.alert).toHaveBeenCalled());
  const first = JSON.parse(staffFetch.mock.calls[0][1].body);
  view.unmount(); view = render(<RegisterStudentTab />); fill(view.container);
  fireEvent.submit(view.container.querySelector('form'));
  await screen.findByText('Student Registered Successfully!');
  expect(JSON.parse(staffFetch.mock.calls[1][1].body)).toEqual(first);
  fireEvent.click(screen.getByRole('button', { name:/Register Another Student/ })); fill(view.container);
  fireEvent.submit(view.container.querySelector('form'));
  await screen.findByText('Student Registered Successfully!');
  expect(JSON.parse(staffFetch.mock.calls[2][1].body).requestId).not.toBe(first.requestId);
});
test('timeout keeps the request ID and double submission sends only once while pending', async () => {
  let reject;
  staffFetch.mockImplementationOnce(() => new Promise((resolve, fail) => { reject = fail; })).mockResolvedValue(success);
  const view = render(<RegisterStudentTab />); fill(view.container);
  fireEvent.submit(view.container.querySelector('form'));
  fireEvent.submit(view.container.querySelector('form'));
  expect(staffFetch).toHaveBeenCalledTimes(1);
  reject(new DOMException('Timeout', 'AbortError'));
  await waitFor(() => expect(window.alert).toHaveBeenCalled());
  fireEvent.submit(view.container.querySelector('form'));
  await screen.findByText('Student Registered Successfully!');
  expect(JSON.parse(staffFetch.mock.calls[1][1].body).requestId).toBe(JSON.parse(staffFetch.mock.calls[0][1].body).requestId);
});
