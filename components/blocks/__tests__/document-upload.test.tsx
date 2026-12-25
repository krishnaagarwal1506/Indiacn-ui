import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { DocumentUpload } from '@/components/blocks/document-upload/document-upload';
import {
  DocumentUploadChecklist,
  DocumentUploadComplete,
  DocumentUploadUploading,
  DocumentUploadWarning,
} from '@/components/examples/blocks/document-upload-demo';

import type { IDocumentRequirement } from '@/components/blocks/document-upload/types';

const INCOME: IDocumentRequirement = {
  id: 'income',
  title: 'Proof of income',
  required: true,
  digilocker: true,
};
const PDF = new File(['x'], 'slip.pdf', { type: 'application/pdf' });

/** Renders the block with sample props, plus overrides. */
const renderUpload = (props: Partial<Parameters<typeof DocumentUpload>[0]> = {}) => {
  const handlers = { onUpload: vi.fn(), onRemove: vi.fn(), onContinue: vi.fn() };
  const view = render(
    <DocumentUpload header={null} documents={[INCOME]} {...handlers} {...props} />,
  );
  return { ...handlers, ...view };
};

describe('DocumentUpload', () => {
  it('opens the picker in the row, hands over the file and keeps focus on the document', async () => {
    const { onUpload, container } = renderUpload();
    const button = screen.getByRole('button', { name: 'Upload Proof of income' });

    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await userEvent.upload(container.querySelector<HTMLInputElement>('input[type=file]')!, PDF);

    expect(onUpload).toHaveBeenCalledWith('income', PDF);
    expect(container.querySelector('input[type=file]')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Proof of income' })).toHaveFocus();
  });

  it('does not hand over a file of the wrong type', async () => {
    const { onUpload, container } = renderUpload();

    await userEvent.click(screen.getByRole('button', { name: 'Upload Proof of income' }));
    await userEvent.upload(
      container.querySelector<HTMLInputElement>('input[type=file]')!,
      new File(['x'], 'notes.txt', { type: 'text/plain' }),
      { applyAccept: false },
    );

    expect(onUpload).not.toHaveBeenCalled();
    expect(screen.getAllByText('File type not allowed: .txt')).not.toHaveLength(0);
  });

  it('names the missing documents instead of continuing', async () => {
    const { onContinue } = renderUpload();

    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(onContinue).not.toHaveBeenCalled();
    const upload = screen.getByRole('button', { name: 'Upload Proof of income' });
    expect(upload).toHaveFocus();
    expect(
      within(screen.getByRole('alert')).getByRole('link', { name: 'Proof of income' }),
    ).toHaveAttribute('href', `#${upload.id}`);
  });

  it('waits for a file that is still uploading, and can cancel it', async () => {
    const { onContinue, onRemove } = renderUpload({
      documents: [{ ...INCOME, file: { name: 'slip.pdf', status: 'uploading', progress: 40 } }],
    });

    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onContinue).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('A file is still uploading');

    await userEvent.click(screen.getByRole('button', { name: 'Cancel upload of slip.pdf' }));
    expect(onRemove).toHaveBeenCalledWith('income');
  });

  it('continues with a flagged file, because an officer decides', async () => {
    const { onContinue } = renderUpload({
      documents: [{ ...INCOME, file: { name: 'slip.pdf', status: 'flagged', warning: 'Blurry.' } }],
    });

    expect(screen.getByText('Blurry.')).toBeInTheDocument();
    expect(screen.getByText('1 of 1 uploaded, 1 to check')).toHaveAttribute('role', 'status');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('shows why DigiLocker failed', async () => {
    renderUpload({ onFetch: () => Promise.resolve('No document found.') });

    await userEvent.click(
      screen.getByRole('button', { name: 'Fetch Proof of income from DigiLocker' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('No document found.');
  });

  it.each([
    ['checklist', DocumentUploadChecklist],
    ['uploading', DocumentUploadUploading],
    ['warning', DocumentUploadWarning],
    ['complete', DocumentUploadComplete],
  ])('%s has no axe violations', async (_name, Screen) => {
    const { container } = render(<Screen />);
    // The header has its own tests.
    expect(await axe(container.querySelector('main')!)).toHaveNoViolations();
  });
});
