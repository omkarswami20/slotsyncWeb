import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useToast } from '../app/hooks';
import { api, useGetMeQuery, useLogoutMutation } from '../services/api';
import { Logo } from './Logo';

const THEME_KEY = 'slotsync-theme';

function currentIsDark() {
  const explicit = document.documentElement.dataset.theme;
  return explicit ? explicit === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}

function toggleTheme() {
  const next = currentIsDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* storage can be blocked; the choice just will not persist */
  }
}

// Restore a saved theme before first paint of the app.
try {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) document.documentElement.dataset.theme = saved;
} catch {
  /* ignore */
}

export function Navbar() {
  const { data: user } = useGetMeQuery();
  const [logout, { isLoading }] = useLogoutMutation();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const navigate = useNavigate();

  async function onLogout() {
    try {
      await logout().unwrap();
    } catch {
      /* even if the request fails, drop local state below */
    }
    dispatch(api.util.resetApiState()); // forget every cached user-specific response
    toast('info', 'You have been logged out.');
    navigate('/');
  }

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link className="brand" to="/" aria-label="SlotSync home">
          <Logo />
          SlotSync
        </Link>
        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-ghost icon-btn"
            aria-label="Toggle theme"
            title="Toggle theme"
            onClick={toggleTheme}
          >
            ◐
          </button>
          {user ? (
            <>
              <Link className="btn btn-ghost hide-sm" to="/dashboard">
                Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={onLogout}
                disabled={isLoading}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost hide-sm" to="/login">
                Log in
              </Link>
              <Link className="btn btn-primary" to="/signup">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
