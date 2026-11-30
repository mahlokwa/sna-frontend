import { logoutStaff, staffFetch, clearStaffSession } from '../api/staffSession';
import { useState, useEffect } from 'react';
import BookingAvailability from './BookingAvailability';
import PaymentRecord from './PaymentRecord';
import AvailableBookings from './AvailableBookings';
import RegisterStudentTab from './RegisterStudentTab';
import '../App5.css';
import useSessionTimeout from './useSessionTimeout';

function InstructorDashboard() {
  useSessionTimeout('/login');
  const [currentTab, setCurrentTab] = useState(0);
  const [staffInfo, setStaffInfo]   = useState(null);

  useEffect(() => {
    staffFetch(`${process.env.REACT_APP_API_URL}/api/staff/me`).then(async response => {
      const identity = await response.json();
      if (!response.ok || identity.role !== 'instructor') throw new Error();
    }).catch(() => { clearStaffSession(); window.location.href = '/login'; });
    const employeeData = localStorage.getItem('employeeData');
    if (employeeData) {
      setStaffInfo(JSON.parse(employeeData));
    } else {
      alert('Please login first');
      window.location.href = '/login';
    }
  }, []);

  const handleLogout = async () => {
    try { await logoutStaff(); } catch { /* Local session cleared even if offline. */ }
    localStorage.removeItem('employeeData');
    window.location.href = '/login';
  };

  if (!staffInfo) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
        Loading...
      </div>
    );
  }

  const tabs = [
    { label: 'Today', icon: 'fa-calendar-days' },
    { label: 'Upcoming', icon: 'fa-calendar-check' },
    { label: 'Past', icon: 'fa-clock' },
    { label: 'Archive', icon: 'fa-box-archive' },
    { label: 'Payments',           icon: 'fa-circle-dollar-to-slot' },
    { label: 'Register Student',   icon: 'fa-user-plus' },
  ];

  return (
    <div className="dashboard-wrapper">

      {/* ── HEADER ── */}
      <div className="dashboard-top-header">
        <div className="header-info">
          <div className="header-logo"><span>SNA</span> DRIVING</div>
          <div className="header-divider"></div>
          <div className="header-title">Instructor Dashboard</div>
          <div className="staff-display">
            <span className="staff-display-name">{staffInfo.fullName}</span>
            <span className="staff-display-role">{staffInfo.role}</span>
          </div>
        </div>
        <button onClick={handleLogout} className="logout-button">
          <i className="fa-solid fa-right-from-bracket" style={{ marginRight: 6 }}></i>
          Logout
        </button>
      </div>

      <BookingAvailability staffId={staffInfo.staffId} />
      {/* ── TABS ── */}
      <div className="dashboard-tabs">
        {tabs.map((tab, i) => (
          <button
            key={i}
            className={`dashboard-tab ${currentTab === i ? 'active-tab' : ''}`}
            onClick={() => setCurrentTab(i)}
          >
            <i className={`fa-solid ${tab.icon}`}></i>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── CONTENT ── */}
      <div className="dashboard-tab-content">
        {currentTab < 4 && <AvailableBookings key={currentTab} staffInfo={staffInfo} view={['today', 'upcoming', 'past', 'archive'][currentTab]} />}
        {currentTab === 4 && <PaymentRecord />}
        {currentTab === 5 && <RegisterStudentTab />}
      </div>

    </div>
  );
}

export default InstructorDashboard;