import { useMemo, useState } from 'react';
import { useToast } from '../../app/hooks';
import { EmptyCard, ErrorCard, PageHead, SkeletonCard } from '../../components/Feedback';
import { SelectField } from '../../components/Fields';
import { useCurrentUser } from '../../components/RouteGuards';
import {
  addDays,
  browserTimeZone,
  formatDateTime,
  formatTime,
  groupByDay,
  toDateInput,
} from '../../lib/schedule';
import { useBookMutation, useCatalogQuery, useSlotsQuery } from '../../services/api';
import { errorMessage, isApiError, type Slot } from '../../types';

const RANGES = [
  { value: '7', label: 'Next 7 days' },
  { value: '14', label: 'Next 14 days' },
  { value: '30', label: 'Next 30 days' },
];

export function BookPage() {
  const user = useCurrentUser();
  const toast = useToast();
  const catalog = useCatalogQuery();
  const [book, { isLoading: booking }] = useBookMutation();

  const [consultantId, setConsultantId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [days, setDays] = useState(7);
  const [picked, setPicked] = useState<Slot | null>(null);

  // You cannot book yourself, so a consultant does not see their own services here.
  const consultants = useMemo(
    () => (catalog.data ?? []).filter((c) => c.id !== user.id),
    [catalog.data, user.id],
  );
  const consultant = consultants.find((c) => c.id === consultantId);
  const service = consultant?.services.find((s) => s.id === serviceId);

  const range = useMemo(() => {
    const today = new Date();
    return { from: toDateInput(today), to: toDateInput(addDays(today, days - 1)) };
  }, [days]);

  const slots = useSlotsQuery(
    { consultantId, serviceId, ...range },
    { skip: !consultant || !service },
  );

  function chooseConsultant(id: string) {
    setConsultantId(id);
    setServiceId(consultants.find((c) => c.id === id)?.services[0]?.id ?? '');
    setPicked(null);
  }

  async function confirm() {
    if (!picked || !service) return;
    try {
      await book({ serviceId: service.id, startAt: picked.startAt }).unwrap();
      toast('success', `Booked for ${formatDateTime(picked.startAt)}.`);
      setPicked(null);
    } catch (err) {
      toast('error', errorMessage(err, 'Could not book this slot.'));
      // The customer already has a session then: clear the pick so they choose another time.
      if (isApiError(err) && err.code === 'CUSTOMER_BUSY') setPicked(null);
      // Someone else may have taken it (or it changed): show the fresh list.
      if (isApiError(err) && (err.code === 'SLOT_TAKEN' || err.code === 'INVALID_SLOT')) {
        setPicked(null);
        void slots.refetch();
      }
    }
  }

  const consultantTz = slots.data?.timezone ?? null;
  const groups = groupByDay(slots.data?.slots ?? []);

  return (
    <>
      <PageHead
        title="Book a consultant"
        subtitle="Pick a consultant and a service, then choose a free time slot."
      />

      {catalog.isLoading && <SkeletonCard />}
      {catalog.isError && <ErrorCard error={catalog.error} />}
      {catalog.data && consultants.length === 0 && (
        <EmptyCard icon="🧑‍🏫">
          No consultants are bookable yet. Consultants appear here once they publish a service.
        </EmptyCard>
      )}

      {consultants.length > 0 && (
        <div className="card">
          <div className="grid-2">
            <SelectField
              label="Consultant"
              value={consultantId}
              onValueChange={chooseConsultant}
              options={[
                { value: '', label: 'Choose a consultant…' },
                ...consultants.map((c) => ({ value: c.id, label: c.fullName })),
              ]}
            />
            <SelectField
              label="Service"
              value={serviceId}
              disabled={!consultant}
              onValueChange={(id) => {
                setServiceId(id);
                setPicked(null);
              }}
              options={
                consultant
                  ? consultant.services.map((s) => ({
                      value: s.id,
                      label: `${s.name} (${s.durationMinutes} min)`,
                    }))
                  : [{ value: '', label: 'Choose a consultant first' }]
              }
            />
          </div>
          <SelectField
            label="Show slots for"
            value={String(days)}
            onValueChange={(v) => {
              setDays(Number(v));
              setPicked(null);
            }}
            options={RANGES}
          />
        </div>
      )}

      {consultant && service && (
        <div className="card stack">
          <div>
            <h2>
              {service.name} with {consultant.fullName}
            </h2>
            <p className="sub">
              {service.durationMinutes} minutes. Times are shown in your time zone (
              {browserTimeZone()}).
              {consultantTz && consultantTz !== browserTimeZone() && (
                <> The consultant works in {consultantTz}.</>
              )}
            </p>
          </div>

          {slots.isFetching && !slots.data && <SkeletonCard />}
          {slots.isError && <ErrorCard error={slots.error} />}
          {slots.data && groups.length === 0 && (
            <EmptyCard icon="📅">
              No free slots in this period. Try a longer range or another consultant.
            </EmptyCard>
          )}

          {groups.map((g) => (
            <section key={g.day} className="day-group">
              <h3>{g.day}</h3>
              <div className="slots">
                {g.slots.map((s) => (
                  <button
                    key={s.startAt}
                    type="button"
                    className={`slot${picked?.startAt === s.startAt ? ' picked' : ''}`}
                    onClick={() => setPicked(s)}
                    aria-pressed={picked?.startAt === s.startAt}
                  >
                    {formatTime(s.startAt)}
                  </button>
                ))}
              </div>
            </section>
          ))}

          {picked && (
            <div className="confirm-bar" role="status">
              <div>
                <strong>{formatDateTime(picked.startAt)}</strong>
                <div className="hint">
                  {service.name} with {consultant.fullName}
                  {consultantTz && consultantTz !== browserTimeZone() && (
                    <> (their time: {formatTime(picked.startAt, consultantTz)})</>
                  )}
                </div>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPicked(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={booking}
                  onClick={confirm}
                >
                  {booking ? 'Booking…' : 'Confirm booking'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
