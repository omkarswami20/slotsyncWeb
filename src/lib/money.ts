const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatMoney = (amount: number) => (amount === 0 ? 'Free' : rupees.format(amount));
