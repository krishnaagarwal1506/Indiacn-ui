import {
  type IDocumentFile,
  type IDocumentRequirement,
} from '@/components/blocks/document-upload/types';

const PROGRESS = { steps: ['Eligibility', 'Personal', 'Documents', 'Submit'], current: 2 };

const FILES: Record<string, IDocumentFile> = {
  aadhaar: {
    name: 'aadhaar_card.pdf',
    description: '1.2 MB',
    status: 'uploaded',
    viewHref: '#aadhaar',
  },
  income: {
    name: 'income_proof.pdf',
    description: '1.8 MB',
    status: 'uploaded',
    viewHref: '#income',
  },
  residence: {
    name: 'electricity_bill.jpg',
    description: '920 KB',
    status: 'uploaded',
    viewHref: '#residence',
  },
  caste: {
    name: 'caste_cert.pdf',
    description: '1.1 MB',
    status: 'uploaded',
    viewHref: '#caste',
  },
};

/** The four documents, with the given files. */
const withFiles = (files: Record<string, IDocumentFile>): IDocumentRequirement[] => [
  { id: 'aadhaar', title: 'Aadhaar card', required: true, file: files.aadhaar },
  {
    id: 'income',
    title: 'Proof of income',
    hint: 'Salary slip or income tax return',
    required: true,
    digilocker: true,
    file: files.income,
  },
  {
    id: 'residence',
    title: 'Residence proof',
    hint: 'Electricity bill, gas bill or ration card',
    required: true,
    digilocker: true,
    file: files.residence,
  },
  {
    id: 'caste',
    title: 'Caste certificate',
    hint: 'SC/ST/OBC applicants only',
    file: files.caste,
  },
];

const FIRST = { aadhaar: FILES.aadhaar };

export { PROGRESS, FILES, withFiles, FIRST };
