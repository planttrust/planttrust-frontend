'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { Button } from '@/shared/ui/Button';
import { checkPhoto } from '../api';
import type { PhotoCheckResult } from '../types';
import { CameraCapture } from './CameraCapture';

interface Photo {
  url: string; // object URL for the preview
  accuracyMetres: number | null; // null for a chosen file
}

type State =
  | { kind: 'idle' }
  | { kind: 'camera' }
  | { kind: 'checking'; photo: Photo }
  | { kind: 'result'; photo: Photo; result: PhotoCheckResult }
  | { kind: 'error'; message: string };

const takenFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

/** Take or choose a site photo and see whether it was taken inside the project's land. */
export function PhotoCheck({ projectId }: { projectId: string }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const fileInput = useRef<HTMLInputElement>(null);
  const photoUrl = 'photo' in state ? state.photo.url : null;

  useEffect(() => {
    if (!photoUrl) return;
    return () => URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  async function check(file: File, accuracyMetres: number | null) {
    const photo = { url: URL.createObjectURL(file), accuracyMetres };
    setState({ kind: 'checking', photo });
    try {
      setState({ kind: 'result', photo, result: await checkPhoto(projectId, file) });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'The check failed. Please try again.';
      setState({ kind: 'error', message });
    }
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // so the same file can be chosen again
    if (file) void check(file, null);
  }

  return (
    <section
      aria-label="Check a site photo"
      className="flex flex-col gap-3 rounded-[16px] bg-background p-4"
    >
      <div>
        <h3 className="text-heading">Check a site photo</h3>
        <p className="text-caption text-muted">
          Take a photo on the land to see whether it is inside the boundary. Your location is saved
          in the photo.
        </p>
      </div>

      {state.kind === 'camera' && (
        <CameraCapture
          onCapture={(file, accuracy) => void check(file, accuracy)}
          onCancel={() => setState({ kind: 'idle' })}
        />
      )}

      {'photo' in state && (
        // eslint-disable-next-line @next/next/no-img-element -- a local preview of the photo
        <img
          src={state.photo.url}
          alt="The photo being checked"
          className="max-h-64 w-full rounded-[12px] object-cover"
        />
      )}

      <div aria-live="polite">
        {state.kind === 'checking' && <p className="text-label">Checking the photo…</p>}
        {state.kind === 'error' && <p className="text-label text-red-700">{state.message}</p>}
        {state.kind === 'result' && (
          <Result result={state.result} accuracyMetres={state.photo.accuracyMetres} />
        )}
      </div>

      {state.kind !== 'camera' && (
        <div className="flex flex-wrap gap-2">
          <Button disabled={state.kind === 'checking'} onClick={() => setState({ kind: 'camera' })}>
            {state.kind === 'idle' ? 'Open camera' : 'Take another photo'}
          </Button>
          <Button
            variant="secondary"
            disabled={state.kind === 'checking'}
            onClick={() => fileInput.current?.click()}
          >
            Choose a photo file
          </Button>
          <input ref={fileInput} type="file" accept="image/jpeg" hidden onChange={onFile} />
        </div>
      )}
    </section>
  );
}

function Result({
  result,
  accuracyMetres,
}: {
  result: PhotoCheckResult;
  accuracyMetres: number | null;
}) {
  const verdict = !result.hasGps
    ? { title: 'No location in this photo', tone: 'bg-[#fdf3e1] text-[#8a5a00]' }
    : result.inside
      ? { title: 'Inside the land boundary', tone: 'bg-tint text-brand' }
      : { title: 'Outside the land boundary', tone: 'bg-red-50 text-red-700' };

  return (
    <div className="flex flex-col gap-2">
      <p className={`rounded-[12px] p-3 text-heading ${verdict.tone}`}>{verdict.title}</p>
      {!result.hasGps && (
        <p className="text-caption text-muted">
          Take the photo with the camera here, or choose one that still has its GPS position.
        </p>
      )}
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-caption">
        {result.lat !== null && result.lng !== null && (
          <>
            <dt className="text-muted">Position</dt>
            <dd>
              {result.lat.toFixed(6)}, {result.lng.toFixed(6)}
              {accuracyMetres !== null && ` (within about ${Math.round(accuracyMetres)} m)`}
            </dd>
          </>
        )}
        <dt className="text-muted">Taken</dt>
        <dd>{result.takenAt ? takenFormat.format(new Date(result.takenAt)) : 'Not recorded'}</dd>
        <dt className="text-muted">Camera</dt>
        <dd>{result.device ?? 'Not recorded'}</dd>
      </dl>
    </div>
  );
}
