import { CircleUserRound, Mail, MapPin, UserRound } from 'lucide-react';

import { type IConsentRequestItem } from '@/components/blocks/consent-capture/consent-capture';

/** Stands in for a call to your server. */
const noop = () => undefined;

const ITEMS: IConsentRequestItem[] = [
  {
    id: 'documents',
    title: 'Documents',
    subItems: [
      { id: 'aadhaar', label: 'Aadhaar Card', required: true },
      { id: 'pan', label: 'PAN' },
      { id: 'driving-licence', label: 'Driving Licence' },
    ],
  },
  {
    id: 'profile',
    title: 'Profile information',
    description: 'Name, Date of Birth, Gender',
    icon: <CircleUserRound />,
    required: true,
  },
  { id: 'email', title: 'Get your email', icon: <Mail /> },
  { id: 'picture', title: 'Get your profile picture', icon: <UserRound /> },
  { id: 'location', title: 'Location', icon: <MapPin /> },
];

const REQUEST = {
  items: ITEMS,
  description:
    'The Revenue Department needs these details to check your Income Certificate application.',
  validUntil: '8 Oct 2026',
  validityNote: 'Today + 30 days',
  onEditValidity: noop,
  onAllow: noop,
  onDeny: noop,
  footer: 'Revenue Department, Government of Maharashtra',
};

export { noop, REQUEST };
