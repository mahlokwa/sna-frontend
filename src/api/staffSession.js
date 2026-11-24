const tokenKey = 'staffSessionToken';
export function saveStaffSession(token) { sessionStorage.setItem(tokenKey, token); }
export function clearStaffSession() {
  sessionStorage.removeItem(tokenKey);
  localStorage.removeItem('employeeData');
}
export async function staffFetch(url, options = {}) {
  const token = sessionStorage.getItem(tokenKey);
  const response = await fetch(url, {
    ...options,
    headers: { ...options.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (response.status === 401) {
    clearStaffSession();
    window.location.assign('/login');
  }
  return response;
}
export async function logoutStaff() {
  try {
    await staffFetch(`${process.env.REACT_APP_API_URL}/api/staff/logout`, { method: 'POST' });
  } finally { clearStaffSession(); }
}
