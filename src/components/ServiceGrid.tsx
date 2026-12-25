import { initials } from '../lib/validation';
import type { CatalogConsultant } from '../types';
import { formatMoney } from '../lib/money';

/** A steady colour per person, so the same consultant always looks the same. */
const hue = (id: string) => [...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 360;

export function ServiceGrid({
  consultants,
  selectedId,
  onSelect,
}: {
  consultants: CatalogConsultant[];
  selectedId: string;
  onSelect: (serviceId: string) => void;
}) {
  const items = consultants.flatMap((c) => c.services.map((s) => ({ consultant: c, service: s })));
  return (
    <div className="service-grid">
      {items.map(({ consultant, service }, i) => (
        <button
          key={service.id}
          type="button"
          className={`service-card${service.id === selectedId ? ' selected' : ''}`}
          style={
            {
              '--hue': hue(consultant.id),
              animationDelay: `${Math.min(i, 12) * 40}ms`,
            } as React.CSSProperties
          }
          aria-pressed={service.id === selectedId}
          onClick={() => onSelect(service.id)}
        >
          <span className="service-avatar" aria-hidden="true">
            {initials(consultant.fullName)}
          </span>
          <span className="service-name">{service.name}</span>
          <span className="service-by">{consultant.fullName}</span>
          <span className="service-meta">
            <span>⏱ {service.durationMinutes} min</span>
            <strong>{formatMoney(service.priceInr)}</strong>
          </span>
        </button>
      ))}
    </div>
  );
}
