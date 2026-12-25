import { Progress } from '@/components/ui/progress';
import { Label2 } from '@/components/ui/typography';

/** Stands in for creating the order and going to the gateway. */
const noop = () => undefined;

const PAYMENT = {
  serviceName: 'Income Certificate',
  payee: 'Revenue Department, Maharashtra',
  fees: [
    { label: 'Application fee', amount: 30 },
    { label: 'Processing charge', amount: 5 },
    { label: 'GST (18%)', amount: 6.3 },
  ],
  methods: [
    { id: 'upi', label: 'UPI', description: 'Pay with any UPI app' },
    { id: 'net-banking', label: 'Net Banking', description: '60+ banks supported' },
    { id: 'card', label: 'Debit / Credit Card', description: 'Visa, MasterCard, RuPay' },
    { id: 'csc', label: 'CSC Centre', description: 'Pay in cash at your nearest CSC' },
  ],
  gatewayName: 'PayGov',
  progress: (
    <div className='flex flex-col gap-2'>
      <Label2 className='tracking-normal text-neutral-700'>Step 4 of 4: Payment</Label2>
      <Progress size='sm' value={4} max={4} aria-label='Application progress' />
    </div>
  ),
  backHref: '#review',
  trackHref: '#track',
  receiptHref: '#receipt.pdf',
  servicesHref: '#services',
  cscHref: '#csc',
  onPay: noop,
};

export { noop, PAYMENT };
