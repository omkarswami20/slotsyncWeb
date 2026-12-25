import { useState } from 'react';
import { useToast } from '../../app/hooks';
import { EmptyCard, ErrorCard, PageHead, SkeletonCard } from '../../components/Feedback';
import { useCurrentUser } from '../../components/RouteGuards';
import { formatMoney } from '../../lib/money';
import { formatDateTime } from '../../lib/schedule';
import { useCancelBookingMutation, useMyBookingsQuery } from '../../services/api';
import { errorMessage, type Booking } from '../../types';

function BookingCard({ booking, upcoming }: { booking: Booking; upcoming: boolean }) {
  const user = useCurrentUser();
  const toast = useToast();
  const [cancel, { isLoading }] = useCancelBookingMutation();
  const iBooked = booking.customer.id === user.id;

  async function onCancel() {
    if (!window.confirm('Cancel this booking? The time slot becomes available again.')) return;
    try {
      await cancel(booking.id).unwrap();
      toast('success', 'Booking cancelled.');
    } catch (err) {
      toast('error', errorMessage(err, 'Could not cancel.'));
    }
  }

  return (
    <div className="card app-card">
      <header>
        <div>
          <strong>{booking.service.name}</strong>
          <div className="hint">
            {iBooked
              ? `with ${booking.consultant.fullName}`
              : `booked by ${booking.customer.fullName}`}
            {' · '}
            {booking.service.durationMinutes} min
          </div>
        </div>
        <span className={`badge ${booking.status === 'confirmed' ? 'approved' : 'rejected'}`}>
          {booking.status}
        </span>
      </header>
      <div className="row-actions" style={{ justifyContent: 'space-between' }}>
        <div>
          <strong>{formatDateTime(booking.startAt)}</strong>
          <div className="hint">
            {iBooked
              ? `Fee: ${formatMoney(booking.priceInr)}`
              : booking.priceInr === 0
                ? 'Free session'
                : `Fee ${formatMoney(booking.priceInr)} − platform ${formatMoney(booking.commissionInr ?? 0)} = you get ${formatMoney(booking.earningsInr ?? 0)}`}
          </div>
        </div>
        {upcoming && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={isLoading}
            onClick={onCancel}
          >
            Cancel booking
          </button>
        )}
      </div>
    </div>
  );
}

export function BookingsPage() {
  const bookings = useMyBookingsQuery();
  // Fixed when the page opens, so the upcoming/past split does not shift while it is on screen.
  const [now] = useState(() => Date.now());

  const all = bookings.data ?? [];
  const upcoming = all.filter((b) => b.status === 'confirmed' && Date.parse(b.startAt) > now);
  const history = all
    .filter((b) => !upcoming.includes(b))
    .sort((a, b) => Date.parse(b.startAt) - Date.parse(a.startAt));

  return (
    <>
      <PageHead
        title="My bookings"
        subtitle="Sessions you booked, and sessions customers booked with you."
      />
      {bookings.isLoading && <SkeletonCard />}
      {bookings.isError && <ErrorCard error={bookings.error} />}
      {bookings.data && all.length === 0 && (
        <EmptyCard icon="🗓️">You have no bookings yet.</EmptyCard>
      )}
      {upcoming.length > 0 && (
        <div className="stack">
          <h2>Upcoming</h2>
          {upcoming.map((b) => (
            <BookingCard key={b.id} booking={b} upcoming />
          ))}
        </div>
      )}
      {history.length > 0 && (
        <div className="stack">
          <h2>Past and cancelled</h2>
          {history.map((b) => (
            <BookingCard key={b.id} booking={b} upcoming={false} />
          ))}
        </div>
      )}
    </>
  );
}
