const CRORE = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });

/** `1250.5` as `₹1,250.5 crore`. */
const formatCrore = (amount: number) => `₹${CRORE.format(amount)} crore`;

/** A part of a whole, as a whole percentage. */
const shareOf = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

export { formatCrore, shareOf };
