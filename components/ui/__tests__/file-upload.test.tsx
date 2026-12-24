import { createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { FileUpload, FileUploadItem, formatFileSize } from '@/components/ui/file-upload';

import type { IUploadFile } from '@/components/ui/file-upload';

const BYTES_PER_MB = 1024 * 1024;

/** A small PDF. */
const pdf = () => new File(['x'], 'form.pdf', { type: 'application/pdf' });
/** A small PNG with an upper-case extension. */
const png = () => new File(['x'], 'photo.PNG', { type: 'image/png' });
/** A small Word file. */
const docx = () => new File(['x'], 'letter.docx', { type: 'application/msword' });

/** A PDF that reports the given size. */
function sized(megabytes: number) {
  const file = pdf();
  Object.defineProperty(file, 'size', { value: megabytes * BYTES_PER_MB });
  return file;
}

const UPLOADED: IUploadFile = { id: '1', name: 'form.pdf', status: 'uploaded' };

/** The file input. */
const input = () => screen.getByLabelText<HTMLInputElement>('Upload');
/** The drop panel. */
const panel = () => document.querySelector<HTMLElement>('[data-slot=file-upload-panel]')!;
/** The live region. */
const live = () => document.querySelector<HTMLElement>('[role=status]')!;
/** Drops files on the panel. */
const drop = (files: File[]) => fireEvent.drop(panel(), { dataTransfer: { files } });

describe('FileUpload picking', () => {
  it('uses a real file input, named by the Upload button and reached with Tab', async () => {
    render(<FileUpload accept='.pdf' name='doc' hint='PDF only' />);

    expect(input()).toHaveAttribute('type', 'file');
    expect(input()).toHaveAttribute('accept', '.pdf');
    expect(input()).toHaveAttribute('name', 'doc');
    expect(input()).toHaveAccessibleDescription('PDF only');
    await userEvent.tab();
    expect(input()).toHaveFocus();
  });

  it('adds an outside label to the name through id', () => {
    render(
      <>
        <label htmlFor='income'>Income certificate</label>
        <FileUpload id='income' />
      </>,
    );

    expect(screen.getByLabelText('Income certificate')).toHaveAccessibleName(
      'Income certificate Upload',
    );
  });

  it('passes chosen files to onFilesAdded', async () => {
    const onFilesAdded = vi.fn();
    render(<FileUpload multiple onFilesAdded={onFilesAdded} />);
    const files = [pdf(), png()];

    await userEvent.upload(input(), files);

    expect(onFilesAdded).toHaveBeenCalledExactlyOnceWith(files);
  });

  it('formats sizes in KB and MB', () => {
    expect(formatFileSize(10)).toBe('1 KB');
    expect(formatFileSize(2048)).toBe('2 KB');
    expect(formatFileSize(1.5 * BYTES_PER_MB)).toBe('1.5 MB');
  });
});

describe('FileUpload checks', () => {
  it.each([
    ['.pdf,.png', 1],
    ['image/*', 1],
    ['image/png', 1],
    ['application/pdf', 0],
    [undefined, 1],
  ])('checks a PNG against accept=%s', (accept, times) => {
    const onFilesAdded = vi.fn();
    render(<FileUpload accept={accept} onFilesAdded={onFilesAdded} />);

    drop([png()]);

    expect(onFilesAdded).toHaveBeenCalledTimes(times);
  });

  it('rejects a wrong type: lists it, reports it, announces it and marks the input', () => {
    const onFilesRejected = vi.fn();
    render(<FileUpload accept='.pdf' onFilesRejected={onFilesRejected} />);
    const file = docx();

    drop([file]);

    expect(onFilesRejected).toHaveBeenCalledWith([
      { file, reason: 'type', message: 'File type not allowed: .docx' },
    ]);
    const row = within(screen.getByRole('list')).getByRole('listitem');
    expect(row).toHaveTextContent('letter.docx');
    expect(row).toHaveTextContent('File type not allowed: .docx');
    expect(live()).toHaveTextContent('letter.docx: File type not allowed: .docx');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(panel()).toHaveAttribute('data-state', 'error');
  });

  it('allows a file of exactly the limit and rejects a larger one', () => {
    const onFilesAdded = vi.fn();
    const onFilesRejected = vi.fn();
    render(
      <FileUpload
        multiple
        maxSizeMB={2}
        onFilesAdded={onFilesAdded}
        onFilesRejected={onFilesRejected}
      />,
    );
    const [atLimit, over] = [sized(2), sized(2.1)];

    drop([atLimit, over]);

    expect(onFilesAdded).toHaveBeenCalledWith([atLimit]);
    expect(onFilesRejected).toHaveBeenCalledWith([
      { file: over, reason: 'size', message: 'File too large. Max size: 2 MB' },
    ]);
  });

  it('clears old rejections on the next pick', () => {
    render(<FileUpload accept='.pdf' />);

    drop([docx()]);
    drop([pdf()]);

    expect(screen.queryByText('letter.docx')).not.toBeInTheDocument();
    expect(input()).not.toHaveAttribute('aria-invalid');
  });

  it('dismisses a rejection and moves focus to the input', async () => {
    render(<FileUpload accept='.pdf' />);
    drop([docx()]);

    await userEvent.click(screen.getByRole('button', { name: 'Remove letter.docx' }));

    expect(screen.queryByText('letter.docx')).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
  });

  it('opens the picker again from Retry on a rejection', async () => {
    render(<FileUpload accept='.pdf' />);
    drop([docx()]);
    const onClick = vi.fn();
    input().addEventListener('click', onClick);

    await userEvent.click(screen.getByRole('button', { name: 'Retry letter.docx' }));

    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('FileUpload drag and drop', () => {
  it('shows the dragging state until the pointer leaves the panel', () => {
    render(<FileUpload />);

    fireEvent.dragEnter(panel(), { dataTransfer: {} });
    expect(panel()).toHaveAttribute('data-state', 'dragging');

    // jsdom drops relatedTarget from drag events, so set it by hand.
    const inner = createEvent.dragLeave(panel());
    Object.defineProperty(inner, 'relatedTarget', { value: panel().firstElementChild });
    fireEvent(panel(), inner);
    expect(panel()).toHaveAttribute('data-state', 'dragging');

    fireEvent.dragLeave(panel());
    expect(panel()).toHaveAttribute('data-state', 'idle');
  });

  it('takes only the first file unless multiple is set', () => {
    const onFilesAdded = vi.fn();
    render(<FileUpload onFilesAdded={onFilesAdded} />);
    const [first, second] = [pdf(), png()];

    drop([first, second]);

    expect(onFilesAdded).toHaveBeenCalledWith([first]);
  });

  it('ignores drops while disabled, but still stops the browser opening the file', () => {
    const onFilesAdded = vi.fn();
    render(<FileUpload disabled onFilesAdded={onFilesAdded} />);

    // fireEvent returns false when the default was prevented.
    expect(drop([pdf()])).toBe(false);
    expect(onFilesAdded).not.toHaveBeenCalled();
    expect(input()).toBeDisabled();
  });
});

describe('FileUpload list', () => {
  it('shows progress, and cancels an upload', async () => {
    const onRemove = vi.fn();
    const file: IUploadFile = { id: '1', name: 'form.pdf', status: 'uploading', progress: 45 };
    render(<FileUpload files={[file]} onRemove={onRemove} />);

    expect(screen.getByRole('progressbar', { name: 'Uploading form.pdf' })).toHaveAttribute(
      'aria-valuenow',
      '45',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cancel upload of form.pdf' }));
    expect(onRemove).toHaveBeenCalledWith(file);
    expect(input()).toHaveFocus();
  });

  it('retries a failed upload through the app', async () => {
    const onRetry = vi.fn();
    const file: IUploadFile = {
      id: '1',
      name: 'form.pdf',
      status: 'error',
      description: 'Offline',
    };
    render(<FileUpload files={[file]} onRetry={onRetry} />);

    await userEvent.click(screen.getByRole('button', { name: 'Retry form.pdf' }));

    expect(onRetry).toHaveBeenCalledWith(file);
  });

  it('announces files that finish or fail, but not those present on mount', () => {
    const { rerender } = render(<FileUpload files={[UPLOADED]} />);
    expect(live()).toBeEmptyDOMElement();

    const next: IUploadFile = { id: '2', name: 'photo.png', status: 'uploading' };
    rerender(<FileUpload files={[UPLOADED, next]} />);
    expect(live()).toBeEmptyDOMElement();

    rerender(<FileUpload files={[UPLOADED, { ...next, status: 'uploaded' }]} />);
    expect(live()).toHaveTextContent('photo.png: Uploaded');

    rerender(
      <FileUpload files={[UPLOADED, { ...next, status: 'error', description: 'Offline' }]} />,
    );
    expect(live()).toHaveTextContent('photo.png: Offline');
  });

  it('offers to add more only when multiple files are allowed', () => {
    const { rerender } = render(<FileUpload files={[UPLOADED]} />);
    expect(screen.queryByRole('button', { name: /Add more/ })).not.toBeInTheDocument();

    rerender(<FileUpload multiple files={[UPLOADED]} />);
    expect(screen.getByRole('button', { name: /Add more/ })).toBeInTheDocument();
  });

  it('hides Remove and Retry when the app does not handle them', () => {
    render(
      <ul>
        <FileUploadItem file={{ id: '1', name: 'a.pdf', status: 'error' }} />
      </ul>,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('FileUpload states', () => {
  it('offers Scan beside Upload, and shows the scanning state', async () => {
    const onScan = vi.fn();
    const { rerender } = render(<FileUpload onScan={onScan} />);

    await userEvent.click(screen.getByRole('button', { name: 'Scan' }));
    expect(onScan).toHaveBeenCalledOnce();

    rerender(<FileUpload scanning onScan={onScan} />);
    expect(screen.getByText('Scanning')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Scan' })).not.toBeInTheDocument();
  });

  it('describes the input with an error in place of the hint', () => {
    render(<FileUpload hint='PDF only' error='Server unavailable' />);

    expect(input()).toHaveAccessibleDescription('Server unavailable');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText('PDF only')).not.toBeInTheDocument();
  });

  it('replaces the English texts', () => {
    render(<FileUpload labels={{ upload: 'अपलोड करें' }} />);

    expect(screen.getByLabelText('अपलोड करें')).toHaveAttribute('type', 'file');
    expect(screen.getByText('Drop file here')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <FileUpload
        multiple
        hint='PDF only'
        files={[
          UPLOADED,
          { id: '2', name: 'b.pdf', status: 'uploading', progress: 10 },
          { id: '3', name: 'c.pdf', status: 'error', description: 'Offline' },
        ]}
        onRemove={vi.fn()}
        onRetry={vi.fn()}
        onScan={vi.fn()}
      />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
