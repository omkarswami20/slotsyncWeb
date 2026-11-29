export type Role = 'customer' | 'consultant' | 'admin';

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
