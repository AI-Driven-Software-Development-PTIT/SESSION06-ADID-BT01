import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';
import {DEFAULT_BOOKING_DATE, DEFAULT_ROOMS_DATE} from './dateUtils.js';

const TABS = [
  {id: 'book', label: 'Đặt phòng', hash: '#dat-phong'},
  {id: 'rooms', label: 'Phòng họp', hash: '#phong-hop'},
  {id: 'my-bookings', label: 'Lịch của tôi', hash: '#lich-cua-toi'},
];

const hashToTab = (hash) => {
  const found = TABS.find((tab) => tab.hash === hash);
  return found ? found.id : 'book';
};

export default function App() {
  const [activeTab, setActiveTab] = useState(() => hashToTab(window.location.hash));
  const [roomsDate, setRoomsDate] = useState(DEFAULT_ROOMS_DATE);
  const [bookingDraft, setBookingDraft] = useState({
    roomId: '1',
    date: DEFAULT_BOOKING_DATE,
    version: 0,
  });

  useEffect(() => {
    const onHashChange = () => setActiveTab(hashToTab(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (tabId) => {
    const target = TABS.find((tab) => tab.id === tabId) ?? TABS[0];
    setActiveTab(target.id);
    if (window.location.hash !== target.hash) {
      window.location.hash = target.hash;
    }
  };

  const handleBookRoom = (roomId, date) => {
    setBookingDraft((prev) => ({
      roomId: String(roomId),
      date: date || DEFAULT_BOOKING_DATE,
      version: prev.version + 1,
    }));
    navigate('book');
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <a
            href="#dat-phong"
            className="navbar-brand"
            onClick={(event) => {
              event.preventDefault();
              navigate('book');
            }}
          >
            Đặt phòng họp
          </a>
          <nav className="navbar-links" aria-label="Điều hướng chính">
            {TABS.map((tab) => (
              <a
                key={tab.id}
                href={tab.hash}
                className={activeTab === tab.id ? 'nav-link active' : 'nav-link'}
                aria-current={activeTab === tab.id ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  navigate(tab.id);
                }}
              >
                {tab.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {activeTab === 'book' && (
          <section aria-labelledby="booking-heading">
            <h1 id="booking-heading" className="page-title">Đặt phòng</h1>
            <BookingForm
              key={bookingDraft.version}
              initialRoomId={bookingDraft.roomId}
              initialDate={bookingDraft.date}
            />
          </section>
        )}
        {activeTab === 'rooms' && (
          <RoomsView
            selectedDate={roomsDate}
            onDateChange={setRoomsDate}
            onBookRoom={handleBookRoom}
          />
        )}
        {activeTab === 'my-bookings' && <MyBookingsView />}
      </main>
    </div>
  );
}
