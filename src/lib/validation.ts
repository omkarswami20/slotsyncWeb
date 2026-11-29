const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (v: string) => EMAIL_RE.test(v.trim());

export function validateSignup(v: { fullName: string; email: string; password: string }) {
  const errors: Record<string, string> = {};
  if (v.fullName.trim().length < 2) errors.fullName = 'Enter your full name.';
  if (!isEmail(v.email)) errors.email = 'Enter a valid email address.';
  if (v.password.length < 8) errors.password = 'Password must be at least 8 characters.';
  return errors;
}

export function validateLogin(v: { email: string; password: string }) {
  const errors: Record<string, string> = {};
  if (!isEmail(v.email)) errors.email = 'Enter a valid email address.';
  if (!v.password) errors.password = 'Enter your password.';
  return errors;
}

export function validateApplication(v: { headline: string; bio: string }) {
  const errors: Record<string, string> = {};
  if (v.headline.trim().length < 5) errors.headline = 'Headline must be at least 5 characters.';
  if (v.bio.trim().length < 20) errors.bio = 'Tell us a bit more (at least 20 characters).';
  return errors;
}

/** 0 (empty or weak) to 4 (strong) */
export function passwordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

export function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}
