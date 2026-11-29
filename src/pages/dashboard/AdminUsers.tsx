import { useState } from 'react';
import { useToast } from '../../app/hooks';
import { ErrorCard, PageHead, SkeletonCard } from '../../components/Feedback';
import { useCurrentUser } from '../../components/RouteGuards';
import {
  useAdminUsersQuery,
  useSuspendUserMutation,
  useUnsuspendUserMutation,
} from '../../services/api';
import { errorMessage, type User } from '../../types';
import { RoleBadges } from './Overview';

const LIMIT = 10;

function UserRow({ user, isMe }: { user: User; isMe: boolean }) {
  const [suspend, suspendState] = useSuspendUserMutation();
  const [unsuspend, unsuspendState] = useUnsuspendUserMutation();
  const toast = useToast();
  const active = user.status === 'active';
  const busy = suspendState.isLoading || unsuspendState.isLoading;

  async function toggle() {
    try {
      await (active ? suspend(user.id) : unsuspend(user.id)).unwrap();
      toast('success', `${user.fullName} ${active ? 'suspended' : 'reactivated'}.`);
    } catch (err) {
      toast('error', errorMessage(err, 'Action failed.'));
    }
  }

  return (
    <tr>
      <td>
        <strong>
          {user.fullName}
          {isMe ? ' (you)' : ''}
        </strong>
        <div className="muted">{user.email}</div>
      </td>
      <td>
        <RoleBadges roles={user.roles} />
      </td>
      <td>
        <span className={`badge ${user.status}`}>{user.status}</span>
      </td>
      <td>
        <div className="row-actions">
          <button
            type="button"
            className={`btn btn-sm ${active ? 'btn-danger' : 'btn-success'}`}
            disabled={isMe || busy}
            onClick={toggle}
          >
            {active ? 'Suspend' : 'Unsuspend'}
          </button>
        </div>
      </td>
    </tr>
  );
}

export function AdminUsersPage() {
  const me = useCurrentUser();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, isFetching } = useAdminUsersQuery({
    page,
    limit: LIMIT,
  });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <>
      <PageHead title="Users" subtitle="Suspending signs a user out everywhere and blocks login." />
      {isLoading && <SkeletonCard />}
      {isError && <ErrorCard error={error} />}
      {data && (
        <div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Roles</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <UserRow key={u.id} user={u} isMe={u.id === me.id} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="pager">
            <span>
              Page {data.page} of {pages} · {data.total} users
              {isFetching ? ' · updating…' : ''}
            </span>
            <div className="row-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                ← Previous
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page >= pages}
                onClick={() => setPage(page + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
