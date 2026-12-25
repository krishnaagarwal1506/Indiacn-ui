/** `Free`, or the amount in rupees. */
const formatFee = (fee: number) => (fee === 0 ? 'Free' : `₹${fee.toLocaleString('en-IN')}`);

/** `1 service`, `5 services`. */
const countServices = (count: number) =>
  `${count.toLocaleString('en-IN')} ${count === 1 ? 'service' : 'services'}`;

export { countServices, formatFee };
