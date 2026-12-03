const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0, notation: 'compact' });
const numbers = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });

export const formatRupees = (value: number) => rupees.format(Number.isFinite(value) ? Math.max(0, value) : 0);
export const formatNumber = (value: number, digits = 1) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: digits }).format(Number.isFinite(value) ? Math.max(0, value) : 0);
export const formatTonnes = (value: number) => `${numbers.format(Number.isFinite(value) ? Math.max(0, value) : 0)} t`;