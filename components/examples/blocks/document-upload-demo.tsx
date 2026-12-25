'use client';

import { useCallback, useState } from 'react';

import { PROGRESS, FILES, withFiles, FIRST } from '@/components/blocks/document-upload/data';
import {
  DocumentUpload,
  type IDocumentUploadProps,
} from '@/components/blocks/document-upload/document-upload';
import { type IDocumentFile } from '@/components/blocks/document-upload/types';
import { formatFileSize } from '@/components/ui/file-upload';
import { Body1, Label1 } from '@/components/ui/typography';

export { default as DocumentUploadChecklist } from '@/components/blocks/document-upload/page';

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
