import {useCallback, useEffect, useState} from 'react';
import {formatDateVN} from './dateUtils.js';

export default function RoomsView({selectedDate, onDateChange, onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [roomsRes, bookingsRes] = await Promise.all([
        fetch('/api/rooms', {signal}),
        fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}`, {signal}),
      ]);
      if (!roomsRes.ok || !bookingsRes.ok) {
        throw new Error('Không thể tải dữ liệu phòng họp.');
      }
      const [roomsData, bookingsData] = await Promise.all([
        roomsRes.json(),
        bookingsRes.json(),
      ]);
      if (!signal?.aborted) {
        setRooms(roomsData);
        setBookings(bookingsData);
      }
    } catch (err) {
      if (err?.name !== 'AbortError' && !signal?.aborted) {
        setError('Không thể tải danh sách phòng họp. Vui lòng thử lại.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [selectedDate]);

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const openPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Fallback to native focus behavior when showPicker is blocked.
    }
  };

  const bookingsByRoom = new Map();
  for (const booking of bookings) {
    if (booking.status !== 'active') continue;
    const list = bookingsByRoom.get(booking.room_id) ?? [];
    list.push(booking);
    bookingsByRoom.set(booking.room_id, list);
  }

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <label className="date-pill">
          <span className="date-pill-text">Ngày: {formatDateVN(selectedDate)}</span>
          <input
            type="date"
            className="date-pill-input"
            aria-label="Chọn ngày xem phòng họp"
            value={selectedDate}
            onClick={openPicker}
            onChange={(event) => {
              if (event.target.value) onDateChange(event.target.value);
            }}
          />
        </label>
      </div>

      {loading && <p className="state-message">Đang tải danh sách phòng họp...</p>}

      {!loading && error && (
        <div className="state-box" role="alert">
          <p className="feedback-error">{error}</p>
          <button type="button" className="btn-secondary" onClick={() => loadData()}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && rooms.length === 0 && (
        <p className="state-message">Hiện chưa có phòng họp nào.</p>
      )}

      {!loading && !error && rooms.length > 0 && (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = bookingsByRoom.get(room.id) ?? [];
            return (
              <article key={room.id} className="card info-card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>

                <div className="room-slots">
                  {slots.length === 0 ? (
                    <p className="room-slot-free">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot) => (
                      <p key={slot.id} className="room-slot-booked">
                        {slot.start_time}–{slot.end_time} đã đặt
                      </p>
                    ))
                  )}
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id, selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
