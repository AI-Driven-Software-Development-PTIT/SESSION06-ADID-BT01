import {useEffect, useState} from 'react';
import {CURRENT_USER, DEFAULT_BOOKING_DATE, formatDateVN} from './dateUtils.js';

export default function BookingForm({initialRoomId = '1', initialDate = DEFAULT_BOOKING_DATE}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    roomId: String(initialRoomId),
    owner: CURRENT_USER,
    title: '',
    date: initialDate,
    startTime: '09:00',
    endTime: '10:00',
  });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {
        if (active) {
          setIsError(true);
          setMessage('Không thể tải danh sách phòng họp.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((prev) => ({...prev, [name]: event.target.value})),
  });

  const openPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Fallback to native focus behavior when showPicker is blocked.
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setIsError(false);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setIsError(false);
        setMessage('Đã đặt phòng');
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setIsError(true);
        setMessage(result.error || 'Không thể đặt phòng. Vui lòng thử lại.');
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="booking-form card" onSubmit={submit}>
      <label className="form-field">
        <span className="form-label">Phòng</span>
        <select className="form-control" {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>

      <label className="form-field">
        <span className="form-label">Nội dung</span>
        <input
          className="form-control"
          placeholder="Nhập tiêu đề cuộc họp"
          {...field('title')}
        />
      </label>

      <label className="form-field">
        <span className="form-label">Ngày</span>
        <span className="date-pill form-date-pill">
          <span className="date-pill-text">{formatDateVN(form.date)}</span>
          <svg className="date-pill-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M3 8.5h14M7 3v3M13 3v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="date"
            className="date-pill-input"
            aria-label="Ngày đặt phòng"
            onClick={openPicker}
            {...field('date')}
          />
        </span>
      </label>

      <div className="form-row">
        <label className="form-field">
          <span className="form-label">Từ</span>
          <input type="time" className="form-control" {...field('startTime')} />
        </label>

        <label className="form-field">
          <span className="form-label">Đến</span>
          <input type="time" className="form-control" {...field('endTime')} />
        </label>
      </div>

      <button type="submit" className="btn-primary booking-submit" disabled={submitting}>
        {submitting ? 'Đang đặt...' : 'Đặt phòng'}
      </button>

      {message && (
        <p className={isError ? 'feedback feedback-error' : 'feedback feedback-success'} role={isError ? 'alert' : 'status'}>
          {message}
        </p>
      )}
    </form>
  );
}
