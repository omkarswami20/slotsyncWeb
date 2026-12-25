import { Navigate, Outlet, useOutletContext } from 'react-router-dom';
import { useGetMeQuery } from '../services/api';
import type { User } from '../types';
import { PageLoading } from './Feedback';

/** The signed-in user, handed down by <RequireAuth> / <RequireRole> through the router outlet. */
export function useCurrentUser(): User {
  return useOutletContext<User>();
}

/** Only for logged-in users. The session is verified with GET /auth/me (cached by RTK Query). */
export function RequireAuth() {
  const { data: user, isLoading } = useGetMeQuery();
  if (isLoading) return <PageLoading />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet context={user} />;
}

/** Login and signup pages bounce logged-in users to the dashboard. */
export function GuestOnly() {
  const { data: user, isLoading } = useGetMeQuery();
  if (isLoading) return <PageLoading />;
  if (user) {
    // A new consultant goes straight to their application.
    const home = user.roles.includes('applicant') ? '/dashboard/apply' : '/dashboard';
    return <Navigate to={home} replace />;
  }
  return <Outlet />;
}

/**
 * Hides pages the user's roles do not allow. This is a UX convenience only: the API enforces
 * the same rules, so editing this check in dev tools would not unlock any data.
 */
export function RequireRole({ allow }: { allow: (user: User) => boolean }) {
  const user = useCurrentUser();
  if (!allow(user)) return <Navigate to="/dashboard" replace />;
  return <Outlet context={user} />;
}
