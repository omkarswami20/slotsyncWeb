import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useToast } from '../app/hooks';
import { TextField, SubmitButton } from '../components/Fields';
import { validateLogin } from '../lib/validation';
import { setCurrentUser, useLoginMutation } from '../services/api';
import { isApiError } from '../types';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const navigate = useNavigate();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    const found = validateLogin({ email, password });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    try {
      const user = await login({ email: email.trim(), password }).unwrap();
      await dispatch(setCurrentUser(user));
      toast('success', `Welcome back, ${user.fullName.split(' ')[0]}!`);
      navigate('/dashboard');
    } catch (err) {
      if (isApiError(err) && Object.keys(err.fieldErrors).length > 0) setErrors(err.fieldErrors);
      else setFormError(isApiError(err) ? err.message : 'Unexpected error. Please try again.');
    }
  }

  const clear = (field: string) => setErrors((prev) => ({ ...prev, [field]: '' }));

  return (
    <main className="container auth-wrap">
      <div className="card auth-card">
        <h1>Welcome back</h1>
        <p className="sub">Log in to manage your account.</p>
        <form noValidate onSubmit={onSubmit}>
          {formError && (
            <div className="form-alert" role="alert">
              {formError}
            </div>
          )}
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            error={errors.email}
            onValueChange={(v) => {
              setEmail(v);
              clear('email');
            }}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            error={errors.password}
            onValueChange={(v) => {
              setPassword(v);
              clear('password');
            }}
          />
          <SubmitButton busy={isLoading} className="btn btn-primary btn-block btn-lg">
            Log in
          </SubmitButton>
        </form>
        <p className="auth-foot">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
