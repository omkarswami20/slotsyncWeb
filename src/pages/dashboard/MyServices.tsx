import { useState, type FormEvent } from 'react';
import { useToast } from '../../app/hooks';
import { EmptyCard, ErrorCard, PageHead, SkeletonCard } from '../../components/Feedback';
import { SelectField, SubmitButton, TextField } from '../../components/Fields';
import { formatMoney } from '../../lib/money';
import {
  useCreateServiceMutation,
  useDeactivateServiceMutation,
  useMyServicesQuery,
} from '../../services/api';
import { errorMessage, isApiError, type Service } from '../../types';

const DURATIONS = [15, 30, 45, 60, 90, 120, 180].map((m) => ({
  value: String(m),
  label: `${m} minutes`,
}));

function ServiceCard({ service }: { service: Service }) {
  const toast = useToast();
  const [deactivate, { isLoading }] = useDeactivateServiceMutation();

  async function onDeactivate() {
    if (!window.confirm(`Stop offering "${service.name}"? Existing bookings are kept.`)) return;
    try {
      await deactivate(service.id).unwrap();
      toast('success', 'Service deactivated.');
    } catch (err) {
      toast('error', errorMessage(err, 'Could not deactivate.'));
    }
  }

  return (
    <div className="card app-card" style={service.active ? undefined : { opacity: 0.6 }}>
      <header>
        <div>
          <strong>{service.name}</strong>
          <div className="hint">
            {service.durationMinutes} minutes · {formatMoney(service.priceInr)}
          </div>
        </div>
        <span className={`badge ${service.active ? 'active' : 'suspended'}`}>
          {service.active ? 'active' : 'inactive'}
        </span>
      </header>
      {service.active && (
        <div className="row-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={isLoading}
            onClick={onDeactivate}
          >
            Deactivate
          </button>
        </div>
      )}
    </div>
  );
}

export function MyServicesPage() {
  const services = useMyServicesQuery();
  const list = services.data?.services;
  const rate = services.data?.commissionPercent;
  const [create, { isLoading }] = useCreateServiceMutation();
  const toast = useToast();
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('60');
  const [price, setPrice] = useState('500');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setErrors({ name: 'Enter a name (at least 2 characters).' });
    const priceInr = Number(price);
    if (!Number.isInteger(priceInr) || priceInr < 0 || priceInr > 100000) {
      return setErrors({ priceInr: 'Enter a fee in whole rupees, 0 to 100000.' });
    }
    setErrors({});
    try {
      await create({
        name: name.trim(),
        durationMinutes: Number(duration),
        priceInr,
      }).unwrap();
      toast('success', 'Service added.');
      setName('');
    } catch (err) {
      if (isApiError(err) && Object.keys(err.fieldErrors).length > 0) setErrors(err.fieldErrors);
      else toast('error', errorMessage(err, 'Could not add the service.'));
    }
  }

  return (
    <>
      <PageHead
        title="My services"
        subtitle="What customers can book with you. Set your working hours under Availability."
      />
      <div className="card">
        <form noValidate onSubmit={onSubmit}>
          <TextField
            label="Service name"
            maxLength={80}
            placeholder="e.g. Career strategy call"
            value={name}
            error={errors.name}
            onValueChange={setName}
          />
          <SelectField
            label="Duration"
            value={duration}
            onValueChange={setDuration}
            options={DURATIONS}
            error={errors.durationMinutes}
          />
          <TextField
            label="Your fee (₹)"
            type="number"
            min={0}
            step={1}
            value={price}
            error={errors.priceInr}
            hint={
              Number(price) <= 0
                ? 'A fee of 0 is shown as Free.'
                : rate === undefined
                  ? ''
                  : `You receive ${formatMoney(Math.round(Number(price) * (100 - rate)) / 100)} after the ${rate}% platform fee.`
            }
            onValueChange={setPrice}
          />
          <SubmitButton busy={isLoading}>Add service</SubmitButton>
        </form>
      </div>

      {services.isLoading && <SkeletonCard />}
      {services.isError && <ErrorCard error={services.error} />}
      {list && list.length === 0 && (
        <EmptyCard icon="🧩">You have no services yet. Add your first one above.</EmptyCard>
      )}
      {list && list.length > 0 && (
        <div className="stack">
          {list.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      )}
    </>
  );
}
