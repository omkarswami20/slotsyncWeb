import { useState } from 'react';
import { useToast } from '../../app/hooks';
import { EmptyCard, ErrorCard, PageHead, SkeletonCard } from '../../components/Feedback';
import { formatDate } from '../../lib/validation';
import {
  useAdminApplicationsQuery,
  useApproveApplicationMutation,
  useRejectApplicationMutation,
} from '../../services/api';
import { errorMessage, type Application, type ApplicationStatus } from '../../types';

const STATUSES: ApplicationStatus[] = ['pending', 'approved', 'rejected'];

function ApplicationCard({ app }: { app: Application }) {
  const [approve, approveState] = useApproveApplicationMutation();
  const [reject, rejectState] = useRejectApplicationMutation();
  const toast = useToast();
  const busy = approveState.isLoading || rejectState.isLoading;

  async function run(kind: 'approve' | 'reject') {
    try {
      await (kind === 'approve' ? approve(app.id) : reject(app.id)).unwrap();
      toast('success', `${kind === 'approve' ? 'Approved' : 'Rejected'} ${app.applicantName}.`);
    } catch (err) {
      toast('error', errorMessage(err, 'Action failed.'));
    }
  }

  return (
    <div className="card app-card">
      <header>
        <div>
          <strong>{app.applicantName}</strong>
          <div className="hint">{app.applicantEmail}</div>
        </div>
        <span className={`badge ${app.status}`}>{app.status}</span>
      </header>
      <strong>{app.headline}</strong>
      <p className="bio">{app.bio}</p>
      <div className="row-actions">
        <span className="hint">Submitted {formatDate(app.createdAt)}</span>
        {app.status === 'pending' && (
          <>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={busy}
              onClick={() => run('reject')}
            >
              Reject
            </button>
            <button
              type="button"
              className="btn btn-success btn-sm"
              disabled={busy}
              onClick={() => run('approve')}
            >
              Approve
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function AdminApplicationsPage() {
  const [status, setStatus] = useState<ApplicationStatus>('pending');
  const { data, isLoading, isError, error } = useAdminApplicationsQuery(status);

  return (
    <>
      <PageHead
        title="Consultant applications"
        subtitle="Approving grants the consultant role immediately."
      />
      <div className="badges">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setStatus(s)}
          >
            {s[0]?.toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      <div className="stack">
        {isLoading && <SkeletonCard />}
        {isError && <ErrorCard error={error} />}
        {data?.length === 0 && <EmptyCard icon="🎉">No {status} applications.</EmptyCard>}
        {data?.map((a) => (
          <ApplicationCard key={a.id} app={a} />
        ))}
      </div>
    </>
  );
}
