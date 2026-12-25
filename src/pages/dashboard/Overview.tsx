import { Link } from 'react-router-dom';
import { PageHead } from '../../components/Feedback';
import { useCurrentUser } from '../../components/RouteGuards';
import { formatMoney } from '../../lib/money';
import {
  useAdminApplicationsQuery,
  useAdminUsersQuery,
  usePlatformEarningsQuery,
} from '../../services/api';
import type { Role } from '../../types';

const TIPS: Record<Role, string> = {
  customer:
    'Find a consultant under Book a consultant, pick a free slot, and manage your sessions in My bookings.',
  applicant:
    'Your consultant registration is waiting for an admin. You can follow it under My application.',
  consultant:
    'You are an approved consultant. Add your services, set your weekly hours under Availability, and customers can book you.',
  admin: 'You can review consultant applications and manage users from the Administration menu.',
};

export function RoleBadges({ roles }: { roles: Role[] }) {
  return (
    <div className="badges">
      {roles.map((r) => (
        <span key={r} className={`badge ${r}`}>
          {r}
        </span>
      ))}
    </div>
  );
}

function AdminStats() {
  const users = useAdminUsersQuery({ page: 1, limit: 1 });
  const pending = useAdminApplicationsQuery('pending');
  const earnings = usePlatformEarningsQuery();
  return (
    <div className="grid-2">
      <div className="card stat">
        <div className="label">Your commission</div>
        <div className="value">
          {earnings.data ? formatMoney(earnings.data.commissionInr) : '–'}
        </div>
      </div>
      <div className="card stat">
        <div className="label">Booked value ({earnings.data?.bookings ?? 0} sessions)</div>
        <div className="value">{earnings.data ? formatMoney(earnings.data.grossInr) : '–'}</div>
      </div>
      <div className="card stat">
        <div className="label">Total users</div>
        <div className="value">{users.data?.total ?? '–'}</div>
      </div>
      <Link className="card stat" to="/dashboard/applications">
        <div className="label">Pending applications</div>
        <div className="value">{pending.data?.length ?? '–'}</div>
      </Link>
    </div>
  );
}

export function OverviewPage() {
  const user = useCurrentUser();
  const first = user.fullName.split(' ')[0];

  return (
    <>
      <PageHead title={`Hello, ${first} 👋`} subtitle="Here is a quick look at your account." />
      <div className="grid-2">
        <div className="card stat">
          <div className="label">Your roles</div>
          <div className="value">
            <RoleBadges roles={user.roles} />
          </div>
        </div>
        <div className="card stat">
          <div className="label">Account status</div>
          <div className="value">
            <span className={`badge ${user.status}`}>{user.status}</span>
          </div>
        </div>
      </div>
      {user.roles.includes('admin') && <AdminStats />}
      <div className="card">
        <h2>What you can do</h2>
        <div className="stack">
          {user.roles.map((r) => (
            <p key={r} className="sub">
              {TIPS[r]}
            </p>
          ))}
        </div>
      </div>
    </>
  );
}
