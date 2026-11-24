import { saveLearnerSession, learnerFetch, logoutLearner, clearLearnerSession } from './learnerSession';
afterEach(() => { clearLearnerSession(); jest.restoreAllMocks(); });
test('learner requests send their scoped session without a staff credential', async () => {
  global.fetch=jest.fn().mockResolvedValue({status:200});
  sessionStorage.setItem('staffSessionToken','staff-token');
  saveLearnerSession('learner.test');
  await learnerFetch('/api/bookings/cancel/1',{method:'PUT',headers:{'Content-Type':'application/json'},body:'{}'});
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer learner.test');
  sessionStorage.removeItem('staffSessionToken');
});
test('learner logout revokes the server session and clears the saved profile',async()=>{
  global.fetch=jest.fn().mockResolvedValue({status:204});
  saveLearnerSession('learner.test');localStorage.setItem('customerBookingData','{}');
  await logoutLearner();
  expect(fetch.mock.calls[0][0]).toContain('/api/bookings/logout');
  expect(sessionStorage.getItem('learnerSessionToken')).toBeNull();
  expect(localStorage.getItem('customerBookingData')).toBeNull();
});
