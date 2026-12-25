import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useToast } from '../app/hooks';
import { StrengthMeter, SubmitButton, TextAreaField, TextField } from '../components/Fields';
import { validateApplication, validateSignup } from '../lib/validation';
import { setCurrentUser, useRegisterConsultantMutation } from '../services/api';
import { isApiError } from '../types';

const EMPTY = { fullName: '', email: '', password: '', headline: '', bio: '' };

export function ConsultantSignupPage() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [register, { isLoading }] = useRegisterConsultantMutation();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const navigate = useNavigate();

  const set = (field: keyof typeof EMPTY) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    const found = { ...validateSignup(form), ...validateApplication(form) };
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    try {
      const user = await register({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        headline: form.headline.trim(),
        bio: form.bio.trim(),
      }).unwrap();
      await dispatch(setCurrentUser(user));
      navigate('/dashboard/apply');
      toast('success', 'Registered. An admin will review your application.');
    } catch (err) {
      if (!isApiError(err)) return setFormError('Unexpected error. Please try again.');
      if (err.code === 'EMAIL_TAKEN') return setErrors({ email: err.message });
      if (Object.keys(err.fieldErrors).length > 0) return setErrors(err.fieldErrors);
      setFormError(err.message);
    }
  }

  return (
    <main className="container auth-wrap">
      <div className="card auth-card">
        <h1>Register as a consultant</h1>
        <p className="sub">Offer your services. An admin approves every consultant.</p>
        <form noValidate onSubmit={onSubmit}>
          {formError && (
            <div className="form-alert" role="alert">
              {formError}
            </div>
          )}
          <TextField
            label="Full name"
            autoComplete="name"
            value={form.fullName}
            error={errors.fullName}
            onValueChange={set('fullName')}
          />
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            error={errors.email}
            onValueChange={set('email')}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            error={errors.password}
            onValueChange={set('password')}
          >
            <StrengthMeter password={form.password} />
          </TextField>
          <TextField
            label="Your profession"
            maxLength={100}
            placeholder="e.g. Physiotherapist"
            value={form.headline}
            error={errors.headline}
            onValueChange={set('headline')}
          />
          <TextAreaField
            label="About your experience"
            maxLength={1000}
            value={form.bio}
            error={errors.bio}
            onValueChange={set('bio')}
          />
          <SubmitButton busy={isLoading} className="btn btn-primary btn-block btn-lg">
            Register as consultant
          </SubmitButton>
        </form>
        <p className="auth-foot">
          Want to book instead? <Link to="/signup">Customer sign-up</Link>
        </p>
      </div>
    </main>
  );
}
