import { useState, type FormEvent } from 'react';
import { useToast } from '../../app/hooks';
import { PageHead } from '../../components/Feedback';
import { SubmitButton, TextField } from '../../components/Fields';
import { useCurrentUser } from '../../components/RouteGuards';
import { useChangePasswordMutation, useUpdateProfileMutation } from '../../services/api';
import { errorMessage, isApiError } from '../../types';

function ProfileCard() {
  const user = useCurrentUser();
  const [name, setName] = useState(user.fullName);
  const [error, setError] = useState('');
  const [update, { isLoading }] = useUpdateProfileMutation();
  const toast = useToast();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Enter your full name.');
    setError('');
    try {
      await update({ fullName: name.trim() }).unwrap();
      toast('success', 'Profile updated.');
    } catch (err) {
      toast('error', errorMessage(err, 'Could not save.'));
    }
  }

  return (
    <div className="card">
      <h2>Profile</h2>
      <p className="sub">{user.email}</p>
      <form noValidate onSubmit={onSubmit}>
        <TextField
          label="Full name"
          autoComplete="name"
          value={name}
          error={error}
          onValueChange={setName}
        />
        <SubmitButton busy={isLoading}>Save changes</SubmitButton>
      </form>
    </div>
  );
}

function PasswordCard() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [change, { isLoading }] = useChangePasswordMutation();
  const toast = useToast();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (!current) found.current = 'Enter your current password.';
    if (next.length < 8) found.next = 'New password must be at least 8 characters.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    try {
      await change({ currentPassword: current, newPassword: next }).unwrap();
      setCurrent('');
      setNext('');
      toast('success', 'Password changed. Other devices were signed out.');
    } catch (err) {
      const message = isApiError(err)
        ? (err.fieldErrors.newPassword ?? err.message)
        : 'Could not change password.';
      setErrors({ current: message });
    }
  }

  return (
    <div className="card">
      <h2>Password</h2>
      <p className="sub">Choose a strong, unique password.</p>
      <form noValidate onSubmit={onSubmit}>
        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={current}
          error={errors.current}
          onValueChange={setCurrent}
        />
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          value={next}
          error={errors.next}
          hint="At least 8 characters. Other devices will be signed out."
          onValueChange={setNext}
        />
        <SubmitButton busy={isLoading}>Update password</SubmitButton>
      </form>
    </div>
  );
}

export function SettingsPage() {
  return (
    <>
      <PageHead title="Settings" subtitle="Manage your profile and security." />
      <ProfileCard />
      <PasswordCard />
    </>
  );
}
