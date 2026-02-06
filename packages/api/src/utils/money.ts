/**
 * Convert amount from baht/dollars to satang/cents (multiply by 100)
 * Ensures precision in monetary calculations
 */
export const toSatang = (amount: number): number => {
  return Math.round(amount * 100);
};

/**
 * Convert amount from satang/cents to baht/dollars (divide by 100)
 */
export const fromSatang = (amount: number): number => {
  return amount / 100;
};

/**
 * Format amount as currency string
 */
export const formatCurrency = (amount: number, currency: string = 'THB'): string => {
  const value = fromSatang(amount);
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: currency,
  }).format(value);
};

/**
 * Validate that amount is a valid monetary value
 */
export const isValidAmount = (amount: number): boolean => {
  return (
    typeof amount === 'number' &&
    !isNaN(amount) &&
    isFinite(amount) &&
    amount >= 0
  );
};
