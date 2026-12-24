'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { addExif } from '../exif';

const MAX_EDGE = 1920; // keeps the upload well under the backend's 10 MB limit

/** The phone's or laptop's current position, as precise as it can give. */
const currentPosition = () =>
  new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 20_000,
      maximumAge: 0,
    }),
  );

interface CameraCaptureProps {
  /** A JPEG carrying the position and time, and how accurate the position is in metres. */
  onCapture: (photo: File, accuracyMetres: number) => void;
  onCancel: () => void;
}

/** Live camera view with a shutter button. The camera is released when this unmounts. */
export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const video = useRef<HTMLVideoElement>(null);
  const mounted = useRef(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mounted.current = true;
    let stream: MediaStream | null = null;
    let cancelled = false;
    async function start() {
      try {
        const opened = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: MAX_EDGE } },
        });
        if (cancelled) {
          opened.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = opened;
        if (video.current) video.current.srcObject = opened;
      } catch {
        if (!cancelled) {
          setError(
            "The camera can't be opened. Allow camera access, and use HTTPS or localhost, or choose a photo file instead.",
          );
        }
      }
    }
    void start();
    return () => {
      cancelled = true;
      mounted.current = false;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function takePhoto() {
    const source = video.current;
    if (!source) return;
    setBusy(true);
    setError(null);

    // Freeze the frame first, so the photo is what was on screen when the button was pressed.
    const takenAt = new Date();
    const scale = Math.min(1, MAX_EDGE / Math.max(source.videoWidth, source.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(source.videoWidth * scale);
    canvas.height = Math.round(source.videoHeight * scale);
    canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);

    try {
      const { coords } = await currentPosition();
      const jpeg = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.9));
      if (!mounted.current) return;
      if (!jpeg) {
        setError("The photo couldn't be saved. Please try again.");
        return;
      }
      const position = { lat: coords.latitude, lng: coords.longitude };
      onCapture(addExif(jpeg, position, takenAt), coords.accuracy);
    } catch {
      if (mounted.current) {
        setError("Your location couldn't be read. Turn on location, allow it, and try again.");
      }
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <video
        ref={video}
        autoPlay
        playsInline
        muted
        onLoadedMetadata={() => setReady(true)}
        aria-label="Camera preview"
        className="aspect-[4/3] w-full rounded-[12px] bg-ink object-cover"
      />
      {error && (
        <p role="alert" className="text-label text-red-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button disabled={!ready || busy} onClick={() => void takePhoto()}>
          {busy ? 'Reading your location…' : 'Take photo'}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
