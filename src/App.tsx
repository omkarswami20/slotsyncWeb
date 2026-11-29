import { Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { GuestOnly, RequireAuth, RequireRole } from './components/RouteGuards';
import { Toasts } from './components/Toasts';
import { AdminApplicationsPage } from './pages/dashboard/AdminApplications';
import { AdminUsersPage } from './pages/dashboard/AdminUsers';
import { ApplyPage } from './pages/dashboard/Apply';
import { DashboardLayout } from './pages/dashboard/DashboardLayout';
import { OverviewPage } from './pages/dashboard/Overview';
import { SettingsPage } from './pages/dashboard/Settings';
import { HomePage } from './pages/Home';
import { LoginPage } from './pages/Login';
import { NotFoundPage } from './pages/NotFound';
import { SignupPage } from './pages/Signup';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route
              element={
                <RequireRole
                  allow={(u) => u.roles.includes('customer') && !u.roles.includes('consultant')}
                />
              }
            >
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
