'use client';

import { Upload } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { Button } from '@/shared/ui/Button';
import { uploadDocument } from '../api';
import { ALLOWED_UPLOAD_TYPES, DOCUMENT_TYPES, MAX_UPLOAD_BYTES, formatSize } from '../documents';
import { tooManyMessage } from '../forms';
import type { DocumentType, DocumentView } from '../types';

/** The backend's messages for uploads are written for users ("You have already uploaded this file."). */
function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return tooManyMessage(err);
    if ([0, 400, 403, 409].includes(err.status)) return err.message;
  }
  return 'The upload failed. Please try again.';
}

/** Choose the kind of document and a file (click or drag and drop), then upload with progress. */
export function DocumentUpload({ onUploaded }: { onUploaded(document: DocumentView): void }) {
  const typeId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<DocumentType | ''>('');
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null); // null = not uploading
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const uploading = progress !== null;

  /** Keeps the file if the backend would accept it (it checks again). */
  function choose(picked: File | undefined) {
    setNotice(null);
    if (!picked) return;
    if (!ALLOWED_UPLOAD_TYPES.includes(picked.type)) {
      setFile(null);
      setError('Choose a PDF, JPG or PNG file.');
    } else if (picked.size > MAX_UPLOAD_BYTES) {
      setFile(null);
      setError('This file is larger than 10 MB.');
    } else {
      setError(null);
      setFile(picked);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!type) return setError('Choose what kind of document this is.');
    if (!file) return setError('Choose a file to upload.');
    setError(null);
    setNotice(null);
    setProgress(0);
    try {
      const document = await uploadDocument(file, type, setProgress);
      onUploaded(document);
      setNotice(`${file.name} is uploaded. We're reading it now.`);
      setFile(null);
      setType('');
      if (input.current) input.current.value = '';
    } catch (err) {
      setError(errorMessage(err));
    }
    setProgress(null);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={typeId} className="text-label">
          Document type
        </label>
        <select
          id={typeId}
          value={type}
          disabled={uploading}
          onChange={(e) => {
            setType(e.target.value as DocumentType | '');
            setError(null);
          }}
          className="min-h-12 w-full rounded-control border border-border bg-surface px-4 py-3 text-control text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <option value="">Choose…</option>
          {DOCUMENT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* The whole box is the file input's label: click it, or drop a file on it. */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!uploading) choose(e.dataTransfer.files[0]);
        }}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
          dragging ? 'border-brand bg-tint' : 'border-border bg-background'
        }`}
      >
        <input
          ref={input}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          disabled={uploading}
          onChange={(e) => choose(e.target.files?.[0])}
          className="sr-only"
        />
        <Upload aria-hidden="true" className="size-6 text-brand" />
        <span className="text-label break-all">
          {file ? file.name : 'Drop a file here, or click to choose one'}
        </span>
        <span className="text-caption text-muted">
          {file ? formatSize(file.size) : 'PDF, JPG or PNG, up to 10 MB'}
        </span>
      </label>

      {uploading && (
        <div className="flex items-center gap-3">
          <progress
            value={progress}
            max={1}
            aria-label="Upload progress"
            className="h-2 flex-1 accent-brand"
          />
          <span className="text-caption text-muted">{Math.round(progress * 100)}%</span>
        </div>
      )}
      {error && (
        <p role="alert" className="text-label text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-label text-brand">
          {notice}
        </p>
      )}

      <Button type="submit" disabled={uploading || !file || !type} className="self-start">
        {uploading ? 'Uploading…' : 'Upload document'}
      </Button>
    </form>
  );
}
