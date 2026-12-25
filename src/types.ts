export type Role = 'customer' | 'applicant' | 'consultant' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string;
  status: 'active' | 'suspended';
  roles: Role[];
}

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface Application {
  id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  headline: string;
  bio: string;
  status: ApplicationStatus;
  createdAt: number;
  reviewedAt: number | null;
}

export interface UsersPage {
  users: User[];
  total: number;
  page: number;
  limit: number;
}

export interface Service {
  id: string;
  consultantId: string;
  name: string;
  durationMinutes: number;
  priceInr: number;
  active: boolean;
}

export interface CatalogConsultant {
  id: string;
  fullName: string;
  services: Service[];
}

/** One weekly availability rule. Times are local wall-clock "HH:MM" in the consultant's zone. */
export interface Rule {
  weekday: number; // 0 = Sunday ... 6 = Saturday
  start: string;
  end: string;
}

export interface Schedule {
  timezone: string | null; // null until the consultant first saves a schedule
  rules: Rule[];
}

export interface Slot {
  startAt: string; // ISO 8601 UTC
  endAt: string;
}

export interface SlotList {
  timezone: string | null;
  slots: Slot[];
}

export interface SlotsQuery {
  consultantId: string;
  serviceId: string;
  from: string; // YYYY-MM-DD, calendar date in the consultant's zone
  to: string;
}

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  consultant: { id: string; fullName: string };
  customer: { id: string; fullName: string };
  service: { id: string; name: string; durationMinutes: number };
  startAt: string;
  endAt: string;
  status: BookingStatus;
  cancelledAt: string | null;
  priceInr: number;
  /** Sent to the consultant of the booking only. */
  commissionInr?: number;
  earningsInr?: number;
}

export type PartOfDay = 'morning' | 'afternoon' | 'evening';

/** What the API understood from a typed request. Anything it could not tell is null. */
export interface ParsedRequest {
  date: string | null; // YYYY-MM-DD in the viewer's calendar
  partOfDay: PartOfDay | null;
  consultantId: string | null;
  serviceId: string | null;
}

/** Normalised error shape produced by our base query. */
export interface ApiError {
  status: number; // 0 = network error
  code: string;
  message: string;
  fieldErrors: Record<string, string>;
}

export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    'message' in value &&
    'fieldErrors' in value
  );
}

export function errorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  return isApiError(err) ? err.message : fallback;
}
