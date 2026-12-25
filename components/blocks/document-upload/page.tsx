'use client';

import { useCallback, useState } from 'react';

import { PROGRESS, FILES, withFiles, FIRST } from '@/components/blocks/document-upload/data';
import { DocumentUpload } from '@/components/blocks/document-upload/document-upload';
import { type IDocumentFile } from '@/components/blocks/document-upload/types';
import { formatFileSize } from '@/components/ui/file-upload';

/** Documents to upload for one application. Replace the sample data and handlers with your own. */
export default function Page() {
  const [documents, setDocuments] = useState(() => withFiles(FIRST));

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
    />
  );
}
