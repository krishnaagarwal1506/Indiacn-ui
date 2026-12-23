'use client';

import { useState } from 'react';

import { FileUpload, FileUploadItem, formatFileSize } from '@/components/ui/file-upload';
import { Label } from '@/components/ui/label';

import type { IUploadFile } from '@/components/ui/file-upload';

const SCAN_MS = 2000;

export function FileUploadDefault() {
  const [files, setFiles] = useState<IUploadFile[]>([]);

  const handleAdded = (added: File[]) => {
    // Send each file here, and update its status and progress as it uploads.
    setFiles(current => [
      ...current,
      ...added.map(file => ({
        id: crypto.randomUUID(),
        name: file.name,
        status: 'uploaded' as const,
        description: formatFileSize(file.size),
      })),
    ]);
  };

  const handleRemove = (file: IUploadFile) => {
    setFiles(current => current.filter(item => item.id !== file.id));
  };

  return (
    <div className='flex w-full max-w-md flex-col gap-2'>
      <Label htmlFor='income-certificate'>Income certificate</Label>
      <FileUpload
        multiple
        id='income-certificate'
        accept='.pdf,.jpg,.jpeg,.png'
        maxSizeMB={5}
        hint='File type: PDF, JPG or PNG. Max size: 5 MB'
        files={files}
        onFilesAdded={handleAdded}
        onRemove={handleRemove}
      />
    </div>
  );
}

export function FileUploadStates() {
  const noop = () => undefined;

  return (
    <ul role='list' aria-label='Example files' className='flex w-full max-w-md flex-col gap-3'>
      <FileUploadItem
        file={{
          id: 'a',
          name: 'aadhaar-card.pdf',
          status: 'uploading',
          progress: 45,
          description: '1.2 MB',
        }}
        onRemove={noop}
      />
      <FileUploadItem
        file={{
          id: 'b',
          name: 'income-certificate.pdf',
          status: 'uploaded',
          description: '840 KB',
        }}
        onRemove={noop}
      />
      <FileUploadItem
        file={{
          id: 'c',
          name: 'photo.docx',
          status: 'error',
          description: 'File type not allowed: .docx',
        }}
        onRemove={noop}
        onRetry={noop}
      />
    </ul>
  );
}

export function FileUploadScan() {
  const [scanning, setScanning] = useState(false);

  const handleScan = () => {
    // Open the scanner or camera here.
    setScanning(true);
    setTimeout(() => setScanning(false), SCAN_MS);
  };

  return (
    <FileUpload
      className='max-w-md'
      accept='.pdf,image/*'
      hint='File type: PDF or image. Max size: 5 MB'
      scanning={scanning}
      onScan={handleScan}
    />
  );
}

export function FileUploadError() {
  return (
    <FileUpload
      className='max-w-md'
      accept='.pdf'
      error='We could not reach the server. Check your connection and upload again.'
    />
  );
}

export function FileUploadDisabled() {
  return <FileUpload disabled className='max-w-md' hint='Fill in your details first' />;
}
