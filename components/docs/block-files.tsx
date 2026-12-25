'use client';

import { useCallback, useEffect, useState } from 'react';

import { CopyButton } from '@/components/docs/copy-button';
import { cn } from '@/lib/utils';

interface IBlockFile {
  /** Where the file is installed, or a name for it. */
  title: string;
  code: string;
  /** The code, highlighted. */
  html: string;
}

const FILE =
  'focus-visible:shadow-focus-ring block w-full cursor-pointer truncate rounded-md px-2.5 py-1.5 text-left font-mono text-xs text-neutral-700 hover:bg-neutral-100 focus-visible:outline-hidden';
const FILE_ON = 'bg-neutral-100 text-neutral font-medium';

/** Splits `app/sign-in/page.tsx` into its folder and name. */
function splitPath(title: string) {
  const at = title.lastIndexOf('/');
  return { folder: at < 0 ? '' : title.slice(0, at), name: title.slice(at + 1) };
}

/** Browser for the files of a block. Loads them when it is first shown. */
function BlockFiles({ name }: { name: string }) {
  const [files, setFiles] = useState<IBlockFile[]>();
  const [failed, setFailed] = useState(false);
  const [title, setTitle] = useState<string>();

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/view/${name}/files`);
      if (!response.ok) throw new Error(String(response.status));
      setFiles(await response.json());
    } catch {
      setFailed(true);
    }
  }, [name]);
  useEffect(() => void load(), [load]);
  const handleRetry = () => {
    setFailed(false);
    void load();
  };

  if (!files) {
    return (
      <div
        role='status'
        className='rounded-lg border border-neutral-200 p-6 text-sm text-neutral-700'
      >
        {failed ? (
          <>
            Could not load the files.{' '}
            <button type='button' onClick={handleRetry} className='cursor-pointer underline'>
              Try again
            </button>
          </>
        ) : (
          'Loading files…'
        )}
      </div>
    );
  }

  const file = files.find(entry => entry.title === title) ?? files[0];

  return (
    <div className='bg-neutral-0 grid overflow-hidden rounded-lg border border-neutral-200 md:h-[600px] md:grid-cols-[15rem_minmax(0,1fr)]'>
      <nav
        aria-label='Files'
        className='max-h-48 overflow-y-auto border-b border-neutral-200 p-2 md:max-h-none md:border-r md:border-b-0'
      >
        <ul className='m-0 list-none p-0'>
          {files.map((entry, index) => {
            const { folder, name: fileName } = splitPath(entry.title);
            const isNewFolder =
              folder && folder !== splitPath(files[index - 1]?.title ?? '').folder;
            return (
              <li key={entry.title}>
                {isNewFolder && (
                  <div className='px-2.5 pt-2 pb-1 text-xs break-all text-neutral-600'>
                    {folder}
                  </div>
                )}
                <button
                  type='button'
                  aria-current={entry === file}
                  onClick={setTitle.bind(null, entry.title)}
                  className={cn(FILE, entry === file && FILE_ON)}
                >
                  {fileName}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <figure className='m-0 flex min-h-0 flex-col font-mono'>
        <figcaption className='flex items-center gap-2 border-b border-neutral-200 bg-neutral-50 py-1.5 pr-1.5 pl-4 text-xs text-neutral-600'>
          <div className='truncate'>{file.title}</div>
          <CopyButton key={file.title} value={file.code} className='ml-auto' />
        </figcaption>
        <div
          tabIndex={0}
          role='region'
          aria-label={`Code of ${file.title}`}
          className='focus-visible:shadow-focus-ring max-h-[600px] min-h-0 flex-1 overflow-auto focus-visible:outline-hidden'
          dangerouslySetInnerHTML={{ __html: file.html }}
        />
      </figure>
    </div>
  );
}

export { BlockFiles };
export type { IBlockFile };
