import { Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { GuestOnly, RequireAuth, RequireRole } from './components/RouteGuards';
import { Toasts } from './components/Toasts';
import { AdminApplicationsPage } from './pages/dashboard/AdminApplications';
import { AdminUsersPage } from './pages/dashboard/AdminUsers';
import { ApplyPage } from './pages/dashboard/Apply';
import { AvailabilityPage } from './pages/dashboard/Availability';
import { BookPage } from './pages/dashboard/Book';
import { BookingsPage } from './pages/dashboard/Bookings';
import { DashboardLayout } from './pages/dashboard/DashboardLayout';
import { MyServicesPage } from './pages/dashboard/MyServices';
import { OverviewPage } from './pages/dashboard/Overview';
import { SettingsPage } from './pages/dashboard/Settings';
import { ConsultantSignupPage } from './pages/ConsultantSignup';
import { HomePage } from './pages/Home';
import { LoginPage } from './pages/Login';
import { NotFoundPage } from './pages/NotFound';
import { SignupPage } from './pages/Signup';
import type { User } from './types';

// The same rules as the API: booking needs a customer account.
const canBook = (u: User) => u.roles.includes('customer');
const hasBookings = (u: User) => canBook(u) || u.roles.includes('consultant');
// Consultants register on their own page, so only a waiting applicant sees the application.
const canApply = (u: User) => u.roles.includes('applicant');

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/consultant/signup" element={<ConsultantSignupPage />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route element={<RequireRole allow={canBook} />}>
              <Route path="book" element={<BookPage />} />
            </Route>
            <Route element={<RequireRole allow={hasBookings} />}>
              <Route path="bookings" element={<BookingsPage />} />
            </Route>
            <Route element={<RequireRole allow={(u) => u.roles.includes('consultant')} />}>
              <Route path="services" element={<MyServicesPage />} />
              <Route path="availability" element={<AvailabilityPage />} />
            </Route>
            <Route element={<RequireRole allow={canApply} />}>
              <Route path="apply" element={<ApplyPage />} />
            </Route>
            <Route element={<RequireRole allow={(u) => u.roles.includes('admin')} />}>
              <Route path="applications" element={<AdminApplicationsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Footer />
      <Toasts />
    </>
  );
}
