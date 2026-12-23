import {useCallback, useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN} from './dateUtils.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const loadBookings = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`,
        {signal},
      );
      if (!response.ok) {
        throw new Error('Không thể tải lịch đặt phòng.');
      }
      const data = await response.json();
      if (!signal?.aborted) {
        setBookings(data);
      }
    } catch (err) {
      if (err?.name !== 'AbortError' && !signal?.aborted) {
        setError('Không thể tải lịch của bạn. Vui lòng thử lại.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadBookings(controller.signal);
    return () => controller.abort();
  }, [loadBookings]);

  useEffect(() => {
    if (!pendingCancel) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setPendingCancel(null);
        setCancelError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingCancel, cancelling]);

  const closeDialog = () => {
    if (cancelling) return;
    setPendingCancel(null);
    setCancelError('');
  };

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setCancelError('');
    setFeedback('');
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setCancelError(result.error || 'Không thể hủy lịch. Vui lòng thử lại.');
        return;
      }
      const cancelledTitle = pendingCancel.title;
      setPendingCancel(null);
      setFeedback(`Đã hủy lịch họp "${cancelledTitle}".`);
      await loadBookings();
    } catch {
      setCancelError('Không thể kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">Lịch của tôi</h1>

      {feedback && (
        <p className="feedback feedback-success banner-feedback" role="status">
          {feedback}
        </p>
      )}

      {loading && <p className="state-message">Đang tải lịch của bạn...</p>}

      {!loading && error && (
        <div className="state-box" role="alert">
          <p className="feedback-error">{error}</p>
          <button type="button" className="btn-secondary" onClick={() => loadBookings()}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <p className="state-message">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isActive = booking.status === 'active';
            return (
              <article key={booking.id} className="card info-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.room_name}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.start_time}–{booking.end_time}
                </p>

                <div className="badge-row">
                  <span className={isActive ? 'status-badge status-active' : 'status-badge status-cancelled'}>
                    {isActive ? 'Đã đặt' : 'Đã hủy'}
                  </span>
                </div>

                {isActive && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setCancelError('');
                        setPendingCancel(booking);
                      }}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
          >
            <h2 id="cancel-dialog-title" className="modal-title">Xác nhận hủy lịch</h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch <strong>{pendingCancel.title}</strong> tại{' '}
              {pendingCancel.room_name} lúc {formatDateVN(pendingCancel.date)} ·{' '}
              {pendingCancel.start_time}–{pendingCancel.end_time}?
            </p>
            {cancelError && (
              <p className="feedback feedback-error modal-error" role="alert">
                {cancelError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn-neutral"
                onClick={closeDialog}
                disabled={cancelling}
              >
                Giữ lại
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={confirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
