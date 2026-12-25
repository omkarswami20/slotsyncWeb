import { describe, expect, it } from 'vitest';
import { formatMoney } from './money';

describe('formatMoney', () => {
  it('shows rupees, paise only when needed, and Free for zero', () => {
    expect(formatMoney(1500)).toBe('₹1,500');
    expect(formatMoney(19.98)).toBe('₹19.98');
    expect(formatMoney(0)).toBe('Free');
  });
});
