import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type {
  ApiError,
  Application,
  ApplicationStatus,
  Booking,
  CatalogConsultant,
  Schedule,
  ParsedRequest,
  Service,
  SlotList,
  SlotsQuery,
  User,
  UsersPage,
} from '../types';

// VITE_API_URL wins. Without it: the local API in development, and the same origin in a
// production build (behind a proxy).
const DEFAULT_API_URL = import.meta.env.DEV ? 'http://localhost:3000' : '';
const API_URL = (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(/\/$/, '');

interface ErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: { field: string; message: string }[];
  };
}

export function toApiError(error: FetchBaseQueryError): ApiError {
  if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
    return {
      status: 0,
      code: 'NETWORK',
      message: 'Cannot reach the server. Check your connection and try again.',
      fieldErrors: {},
    };
  }
  const body = (typeof error.data === 'object' ? error.data : null) as ErrorBody | null;
  const fieldErrors: Record<string, string> = {};
  for (const d of body?.error?.details ?? []) {
    if (d.field && !fieldErrors[d.field]) fieldErrors[d.field] = d.message;
  }
  return {
    status: typeof error.status === 'number' ? error.status : 500,
    code: body?.error?.code ?? 'ERROR',
    message: body?.error?.message ?? 'Something went wrong.',
    fieldErrors,
  };
}

// credentials: 'include' is what lets the browser send the HttpOnly session cookie to the API
// on a different origin (the API must answer with CORS and Access-Control-Allow-Credentials).
const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${API_URL}/api/v1`,
  credentials: 'include',
});

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, ApiError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error) return { error: toApiError(result.error) };
  return { data: result.data, meta: result.meta };
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: [
    'Me',
    'Users',
    'MyApplications',
    'Applications',
    'Services',
    'Catalog',
    'Schedule',
    'Slots',
    'Bookings',
  ],
  refetchOnFocus: true, // re-check the session when the tab regains focus
  refetchOnReconnect: true,
  endpoints: (build) => ({
    /* ---------- auth ---------- */
    getMe: build.query<User, void>({
      query: () => '/auth/me',
      transformResponse: (r: { user: User }) => r.user,
      providesTags: ['Me'],
    }),
    login: build.mutation<User, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: (r: { user: User }) => r.user,
    }),
    register: build.mutation<User, { fullName: string; email: string; password: string }>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: (r: { user: User }) => r.user,
    }),
    registerConsultant: build.mutation<
      User,
      { fullName: string; email: string; password: string; headline: string; bio: string }
    >({
      query: (body) => ({ url: '/auth/register-consultant', method: 'POST', body }),
      transformResponse: (r: { user: User }) => r.user,
      invalidatesTags: ['MyApplications', 'Applications'],
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    updateProfile: build.mutation<User, { fullName: string }>({
      query: (body) => ({ url: '/auth/me', method: 'PATCH', body }),
      transformResponse: (r: { user: User }) => r.user,
      invalidatesTags: ['Me'],
    }),
    changePassword: build.mutation<void, { currentPassword: string; newPassword: string }>({
      query: (body) => ({ url: '/auth/change-password', method: 'POST', body }),
    }),

    /* ---------- consultant applications (customer) ---------- */
    myApplications: build.query<Application[], void>({
      query: () => '/consultant-applications/mine',
      transformResponse: (r: { applications: Application[] }) => r.applications,
      providesTags: ['MyApplications'],
    }),
    apply: build.mutation<Application, { headline: string; bio: string }>({
      query: (body) => ({
        url: '/consultant-applications',
        method: 'POST',
        body,
      }),
      transformResponse: (r: { application: Application }) => r.application,
      invalidatesTags: ['MyApplications', 'Applications'],
    }),

    /* ---------- consultant: services and weekly availability ---------- */
    myServices: build.query<Service[], void>({
      query: () => '/services/mine',
      transformResponse: (r: { services: Service[] }) => r.services,
      providesTags: ['Services'],
    }),
    createService: build.mutation<
      Service,
      { name: string; durationMinutes: number; priceInr: number }
    >({
      query: (body) => ({ url: '/services', method: 'POST', body }),
      transformResponse: (r: { service: Service }) => r.service,
      invalidatesTags: ['Services', 'Catalog'],
    }),
    deactivateService: build.mutation<void, string>({
      query: (id) => ({ url: `/services/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Services', 'Catalog', 'Slots'],
    }),
    mySchedule: build.query<Schedule, void>({
      query: () => '/availability/mine',
      providesTags: ['Schedule'],
    }),
    saveSchedule: build.mutation<Schedule, Schedule & { timezone: string }>({
      query: (body) => ({ url: '/availability/mine', method: 'PUT', body }),
      invalidatesTags: ['Schedule', 'Slots'],
    }),

    /* ---------- booking ---------- */
    catalog: build.query<CatalogConsultant[], void>({
      query: () => '/services/catalog',
      transformResponse: (r: { consultants: CatalogConsultant[] }) => r.consultants,
      providesTags: ['Catalog'],
    }),
    parseBookingRequest: build.mutation<ParsedRequest, { text: string; timeZone: string }>({
      query: (body) => ({ url: '/ai/parse-booking-request', method: 'POST', body }),
    }),
    slots: build.query<SlotList, SlotsQuery>({
      query: (q) => ({ url: '/bookings/slots', params: q }),
      providesTags: ['Slots'],
    }),
    platformEarnings: build.query<
      { bookings: number; grossInr: number; commissionInr: number },
      void
    >({
      query: () => '/bookings/platform-earnings',
      providesTags: ['Bookings'],
    }),
    myBookings: build.query<Booking[], void>({
      query: () => '/bookings',
      transformResponse: (r: { bookings: Booking[] }) => r.bookings,
      providesTags: ['Bookings'],
    }),
    book: build.mutation<Booking, { serviceId: string; startAt: string }>({
      query: (body) => ({ url: '/bookings', method: 'POST', body }),
      transformResponse: (r: { booking: Booking }) => r.booking,
      invalidatesTags: ['Bookings', 'Slots'],
    }),
    cancelBooking: build.mutation<Booking, string>({
      query: (id) => ({ url: `/bookings/${id}/cancel`, method: 'POST' }),
      transformResponse: (r: { booking: Booking }) => r.booking,
      invalidatesTags: ['Bookings', 'Slots'],
    }),

    /* ---------- admin ---------- */
    adminUsers: build.query<UsersPage, { page: number; limit: number }>({
      query: ({ page, limit }) => `/admin/users?page=${page}&limit=${limit}`,
      providesTags: ['Users'],
    }),
    suspendUser: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/users/${id}/suspend`, method: 'POST' }),
      invalidatesTags: ['Users'],
    }),
    unsuspendUser: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/users/${id}/unsuspend`, method: 'POST' }),
      invalidatesTags: ['Users'],
    }),
    adminApplications: build.query<Application[], ApplicationStatus>({
      query: (status) => `/admin/consultant-applications?status=${status}`,
      transformResponse: (r: { applications: Application[] }) => r.applications,
      providesTags: ['Applications'],
    }),
    approveApplication: build.mutation<void, string>({
      query: (id) => ({
        url: `/admin/consultant-applications/${id}/approve`,
        method: 'POST',
      }),
      invalidatesTags: ['Applications', 'Users'],
    }),
    rejectApplication: build.mutation<void, string>({
      query: (id) => ({
        url: `/admin/consultant-applications/${id}/reject`,
        method: 'POST',
      }),
      invalidatesTags: ['Applications'],
    }),
  }),
});

/** Put the freshly logged-in user straight into the cache, so no extra /me round trip is needed. */
export const setCurrentUser = (user: User) => api.util.upsertQueryData('getMe', undefined, user);

export const {
  useGetMeQuery,
  useLoginMutation,
  useRegisterMutation,
  useRegisterConsultantMutation,
  useLogoutMutation,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useMyApplicationsQuery,
  useApplyMutation,
  useMyServicesQuery,
  useCreateServiceMutation,
  useDeactivateServiceMutation,
  useMyScheduleQuery,
  useSaveScheduleMutation,
  useCatalogQuery,
  useSlotsQuery,
  useParseBookingRequestMutation,
  useMyBookingsQuery,
  usePlatformEarningsQuery,
  useBookMutation,
  useCancelBookingMutation,
  useAdminUsersQuery,
  useSuspendUserMutation,
  useUnsuspendUserMutation,
  useAdminApplicationsQuery,
  useApproveApplicationMutation,
  useRejectApplicationMutation,
} = api;
