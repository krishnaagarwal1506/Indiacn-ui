'use client';

import { useCallback, useState } from 'react';

import {
  DocumentUpload,
  type IDocumentFile,
  type IDocumentRequirement,
  type IDocumentUploadProps,
} from '@/components/blocks/document-upload';
import { formatFileSize } from '@/components/ui/file-upload';
import { Body1, Label1 } from '@/components/ui/typography';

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

interface IDemoProps extends Partial<Pick<IDocumentUploadProps, 'layout' | 'aside'>> {
  files: Record<string, IDocumentFile>;
}

function IncomeDocuments({ files, ...props }: IDemoProps) {
  const [documents, setDocuments] = useState(() => withFiles(files));

  const setFile = useCallback(
    (id: string, file?: IDocumentFile) =>
      setDocuments(current =>
        current.map(document => (document.id === id ? { ...document, file } : document)),
      ),
    [],
  );
  // A real app sends the file here and reports its progress.
  const handleUpload = useCallback(
    (id: string, file: File) =>
      setFile(id, { name: file.name, description: formatFileSize(file.size), status: 'uploaded' }),
    [setFile],
  );
  const handleRemove = useCallback((id: string) => setFile(id), [setFile]);
  const handleFetch = useCallback((id: string) => setFile(id, FILES[id]), [setFile]);
  const handleContinue = useCallback(() => window.location.assign('#submit'), []);
  const handleBack = useCallback(() => window.history.back(), []);

  return (
    <DocumentUpload
      progress={PROGRESS}
      documents={documents}
      description='PDF or JPG, up to 5 MB each. Documents must be self-attested.'
      note='We use AI to flag quality issues, but officers make the final call.'
      onUpload={handleUpload}
      onRemove={handleRemove}
      onFetch={handleFetch}
      onContinue={handleContinue}
      onBack={handleBack}
      {...props}
    />
  );
}

const FIRST = { aadhaar: FILES.aadhaar };

export function DocumentUploadChecklist() {
  return <IncomeDocuments files={FIRST} />;
}

export function DocumentUploadColumn() {
  return (
    <IncomeDocuments
      files={FIRST}
      layout='column'
      aside={
        <div className='flex max-w-md flex-col gap-4'>
          <Label1 className='text-3xl leading-9 font-semibold'>Before you upload</Label1>
          <Body1>Use a clear, well-lit scan or photo that shows the whole page.</Body1>
          <Body1>Sign each copy to attest it yourself.</Body1>
        </div>
      }
    />
  );
}

export function DocumentUploadFull() {
  return <IncomeDocuments files={FIRST} layout='full' />;
}

export function DocumentUploadUploading() {
  return (
    <IncomeDocuments
      files={{
        ...FIRST,
        income: { name: 'income_proof.pdf', status: 'uploading', progress: 65 },
      }}
    />
  );
}

export function DocumentUploadWarning() {
  return (
    <IncomeDocuments
      files={{
        ...FIRST,
        income: FILES.income,
        residence: {
          ...FILES.residence,
          status: 'flagged',
          warning: 'The photo looks blurry. Upload a clearer copy so an officer can read it.',
        },
      }}
    />
  );
}

export function DocumentUploadComplete() {
  return <IncomeDocuments files={FILES} />;
}
