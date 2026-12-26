import type { DocumentStatus, DocumentType } from './types';

export const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: 'BUSINESS_REGISTRATION', label: 'Business registration certificate' },
  { value: 'LAND_DEED', label: 'Land deed' },
  { value: 'OTHER', label: 'Other supporting document' },
];

export function documentTypeLabel(type: DocumentType): string {
  return DOCUMENT_TYPES.find((t) => t.value === type)?.label ?? 'Document';
}

export const DOCUMENT_STATUS: Record<
  DocumentStatus,
  { label: string; tone: string; note?: string }
> = {
  processing: { label: 'Reading…', tone: 'bg-background text-muted' },
  read: { label: 'Read', tone: 'bg-tint text-brand' },
  needs_review: {
    label: 'Needs a manual check',
    tone: 'bg-[#fff6e0] text-[#7a5300]',
    note: 'Little or no text could be read, so an administrator will check this one by hand.',
  },
  failed: {
    label: "Couldn't be read",
    tone: 'bg-[#fdecea] text-red-700',
    note: 'Something went wrong while reading this file. Try uploading a clearer copy.',
  },
};

/** The backend's limits for an upload (contracts/m1-users.md). */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const dateTime = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
});
