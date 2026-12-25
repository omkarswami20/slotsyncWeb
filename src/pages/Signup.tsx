import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useToast } from '../app/hooks';
import { StrengthMeter, SubmitButton, TextField } from '../components/Fields';
import { validateSignup } from '../lib/validation';
import { setCurrentUser, useRegisterMutation } from '../services/api';
import { isApiError } from '../types';

export function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [register, { isLoading }] = useRegisterMutation();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const navigate = useNavigate();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    const found = validateSignup({ fullName, email, password });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    try {
      const user = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      }).unwrap();
      await dispatch(setCurrentUser(user));
      toast('success', 'Account created. Welcome to SlotSync!');
      navigate('/dashboard');
    } catch (err) {
      if (!isApiError(err)) return setFormError('Unexpected error. Please try again.');
      if (err.code === 'EMAIL_TAKEN') return setErrors({ email: err.message });
      if (Object.keys(err.fieldErrors).length > 0) return setErrors(err.fieldErrors);
      setFormError(err.message);
    }
  }

  const clear = (field: string) => setErrors((prev) => ({ ...prev, [field]: '' }));

  return (
    <main className="container auth-wrap">
      <div className="card auth-card">
        <h1>Create your account</h1>
        <p className="sub">Free to join. Customers can book right away.</p>
        <form noValidate onSubmit={onSubmit}>
          {formError && (
            <div className="form-alert" role="alert">
              {formError}
            </div>
          )}
          <TextField
            label="Full name"
            autoComplete="name"
            placeholder="Asha Rao"
            value={fullName}
            error={errors.fullName}
            onValueChange={(v) => {
              setFullName(v);
              clear('fullName');
            }}
          />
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
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            error={errors.password}
            hint="Use 12+ characters with a mix of letters, numbers and symbols."
            onValueChange={(v) => {
              setPassword(v);
              clear('password');
            }}
          >
            <StrengthMeter password={password} />
          </TextField>
          <SubmitButton busy={isLoading} className="btn btn-primary btn-block btn-lg">
            Create account
          </SubmitButton>
        </form>
        <p className="auth-foot">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
        <p className="auth-foot">
          Are you a consultant? <Link to="/consultant/signup">Register here</Link>
        </p>
      </div>
    </main>
  );
}
