import { useState, type FormEvent } from 'react';
import { useToast } from '../../app/hooks';
import { SubmitButton, TextAreaField, TextField } from '../../components/Fields';
import { EmptyCard, ErrorCard, PageHead, SkeletonCard } from '../../components/Feedback';
import { formatDate, validateApplication } from '../../lib/validation';
import { useApplyMutation, useMyApplicationsQuery } from '../../services/api';
import { errorMessage, isApiError } from '../../types';

export function ApplyPage() {
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apply, { isLoading }] = useApplyMutation();
  const history = useMyApplicationsQuery();
  const toast = useToast();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateApplication({ headline, bio });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    try {
      await apply({ headline: headline.trim(), bio: bio.trim() }).unwrap();
      toast('success', 'Application submitted. An admin will review it soon.');
      setHeadline('');
      setBio('');
    } catch (err) {
      if (isApiError(err) && Object.keys(err.fieldErrors).length > 0) setErrors(err.fieldErrors);
      else toast('error', errorMessage(err, 'Could not submit.'));
    }
  }

  return (
    <>
      <PageHead
        title="Become a consultant"
        subtitle="Apply, wait for an admin to approve you, then add your services and weekly hours."
      />
      <div className="card">
        <form noValidate onSubmit={onSubmit}>
          <TextField
            label="Headline"
            maxLength={100}
            placeholder="e.g. Senior career coach for engineers"
            value={headline}
            error={errors.headline}
            onValueChange={setHeadline}
          />
          <TextAreaField
            label="About you"
            maxLength={1000}
            placeholder="Tell us about your experience and what you can help customers with."
            value={bio}
            error={errors.bio}
            onValueChange={setBio}
          />
          <SubmitButton busy={isLoading}>Submit application</SubmitButton>
        </form>
      </div>

      {history.isLoading && <SkeletonCard />}
      {history.isError && <ErrorCard error={history.error} />}
      {history.data && history.data.length === 0 && (
        <EmptyCard icon="📭">You have not applied yet.</EmptyCard>
      )}
      {history.data && history.data.length > 0 && (
        <div className="stack">
          <h2>Your applications</h2>
          {history.data.map((a) => (
            <div className="card app-card" key={a.id}>
              <header>
                <strong>{a.headline}</strong>
                <span className={`badge ${a.status}`}>{a.status}</span>
              </header>
              <p className="bio">{a.bio}</p>
              <span className="hint">Submitted {formatDate(a.createdAt)}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
