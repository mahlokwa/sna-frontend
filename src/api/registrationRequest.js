// A tab retains its attempt across network errors, timeouts and page reloads.
// Do not store learner details or booking tokens here.
const key = 'sna.registrationRequestId';
export function registrationRequestId() {
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
}
export function clearRegistrationRequest() {
  sessionStorage.removeItem(key);
}
