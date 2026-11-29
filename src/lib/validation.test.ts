import { describe, expect, it } from 'vitest';
import {
  initials,
  isEmail,
  passwordStrength,
  validateApplication,
  validateLogin,
  validateSignup,
} from './validation';

describe('validation', () => {
  it('validates emails', () => {
    expect(isEmail('a@b.co')).toBe(true);
    expect(isEmail('nope')).toBe(false);
  });

  it('flags every bad signup field', () => {
    const errors = validateSignup({
      fullName: 'A',
      email: 'x',
      password: 'short',
    });
    expect(Object.keys(errors).sort()).toEqual(['email', 'fullName', 'password']);
    expect(
      validateSignup({
        fullName: 'Asha Rao',
        email: 'a@b.co',
        password: 'longenough',
      }),
    ).toEqual({});
  });

  it('requires login fields', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Enter a valid email address.',
      password: 'Enter your password.',
    });
  });

  it('checks the consultant application', () => {
    expect(Object.keys(validateApplication({ headline: 'hi', bio: 'short' }))).toEqual([
      'headline',
      'bio',
    ]);
  });

  it('scores password strength', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('Sup3r-Secret-Pass!')).toBe(4);
  });

  it('builds initials', () => {
    expect(initials('Asha Rao')).toBe('AR');
    expect(initials('')).toBe('?');
  });
});
