const key = 'learnerSessionToken';
export const saveLearnerSession = token => sessionStorage.setItem(key, token);
export function clearLearnerSession() {
  sessionStorage.removeItem(key);
  localStorage.removeItem('customerBookingData');
}
export async function learnerFetch(url, options = {}) {
  const token = sessionStorage.getItem(key);
  const response = await fetch(url, { ...options, headers: { ...options.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
  if (response.status === 401) { clearLearnerSession(); window.location.assign('/custlogin'); }
  return response;
}
export async function logoutLearner() {
  try { await learnerFetch(`${process.env.REACT_APP_API_URL}/api/bookings/logout`, { method: 'POST' }); }
  finally { clearLearnerSession(); }
}
