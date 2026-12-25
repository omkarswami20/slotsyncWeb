import { NavLink, Outlet } from 'react-router-dom';
import { useCurrentUser } from '../../components/RouteGuards';
import { initials } from '../../lib/validation';
import type { User } from '../../types';

interface NavItem {
  to: string;
  icon: string;
  label: string;
  end?: boolean;
}

function navFor(user: User): { links: NavItem[]; admin: NavItem[] } {
  const links: NavItem[] = [{ to: '/dashboard', icon: '🏠', label: 'Overview', end: true }];
  if (user.roles.includes('customer')) {
    links.push({ to: '/dashboard/book', icon: '📅', label: 'Book a consultant' });
  }
  if (user.roles.includes('customer') || user.roles.includes('consultant')) {
    links.push({ to: '/dashboard/bookings', icon: '🗓️', label: 'My bookings' });
  }
  if (user.roles.includes('consultant')) {
    links.push(
      { to: '/dashboard/services', icon: '🧩', label: 'My services' },
      { to: '/dashboard/availability', icon: '⏰', label: 'Availability' },
    );
  }
  if (user.roles.includes('applicant')) {
    links.push({ to: '/dashboard/apply', icon: '🎓', label: 'My application' });
  } else if (user.roles.includes('customer') && !user.roles.includes('consultant')) {
    links.push({ to: '/dashboard/apply', icon: '🎓', label: 'Become a consultant' });
  }
  links.push({ to: '/dashboard/settings', icon: '⚙️', label: 'Settings' });
  const admin: NavItem[] = user.roles.includes('admin')
    ? [
        { to: '/dashboard/applications', icon: '📝', label: 'Applications' },
        { to: '/dashboard/users', icon: '👥', label: 'Users' },
      ]
    : [];
  return { links, admin };
}

function SideLink({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}
    >
      <span>{item.icon}</span>
      {item.label}
    </NavLink>
  );
}

export function DashboardLayout() {
  const user = useCurrentUser();
  const { links, admin } = navFor(user);

  return (
    <main className="container dash">
      <aside className="card sidebar">
        <div className="profile-mini">
          <div className="avatar">{initials(user.fullName)}</div>
          <div className="who">
            <strong>{user.fullName}</strong>
            <span>{user.email}</span>
          </div>
        </div>
        <nav className="side-nav" aria-label="Dashboard">
          {links.map((l) => (
            <SideLink key={l.to} item={l} />
          ))}
        </nav>
        {admin.length > 0 && (
          <>
            <div className="side-label">Administration</div>
            <nav className="side-nav" aria-label="Administration">
              {admin.map((l) => (
                <SideLink key={l.to} item={l} />
              ))}
            </nav>
          </>
        )}
      </aside>
      <section className="stack">
        <Outlet context={user} />
      </section>
    </main>
  );
}
