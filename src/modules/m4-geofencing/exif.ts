// A photo taken inside a web page has no EXIF data, but the backend reads the position from it.
// This writes the device's position and the capture time into the JPEG before it is uploaded.

import type { LatLng } from './types';

const ASCII = 2;
const LONG = 4;
const RATIONAL = 5;
const TIFF_LENGTH = 198;

/** The APP1 (Exif) segment holding the time taken and the GPS position. */
export function exifSegment(position: LatLng, takenAt: Date): Uint8Array<ArrayBuffer> {
  const head = [0xff, 0xe1, 0, 2 + 6 + TIFF_LENGTH, 0x45, 0x78, 0x69, 0x66, 0, 0];
  const out = new Uint8Array(head.length + TIFF_LENGTH);
  out.set(head);
  const view = new DataView(out.buffer, head.length);
  const u16 = (at: number, n: number) => view.setUint16(at, n, true);
  const u32 = (at: number, n: number) => view.setUint32(at, n, true);
  const text = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i));
  };
  const entry = (at: number, tag: number, type: number, count: number, value: number | string) => {
    u16(at, tag);
    u16(at + 2, type);
    u32(at + 4, count);
    if (typeof value === 'string') text(at + 8, value);
    else u32(at + 8, value);
  };
  // Degrees, minutes and seconds as three fractions, counted in 1/10000 of a second.
  const dms = (at: number, degrees: number) => {
    const units = Math.round(Math.abs(degrees) * 3600 * 10_000);
    const parts = [
      [Math.floor(units / 36_000_000), 1],
      [Math.floor((units % 36_000_000) / 600_000), 1],
      [units % 600_000, 10_000],
    ];
    parts.forEach(([num, den], i) => {
      u32(at + i * 8, num);
      u32(at + i * 8 + 4, den);
    });
  };

  const pad = (n: number) => String(n).padStart(2, '0');
  const t = takenAt;
  const date = `${t.getFullYear()}:${pad(t.getMonth() + 1)}:${pad(t.getDate())}`;
  const time = `${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`;
  const minutes = -t.getTimezoneOffset();
  const sign = minutes < 0 ? '-' : '+';
  const offset = `${sign}${pad(Math.floor(Math.abs(minutes) / 60))}:${pad(Math.abs(minutes) % 60)}`;

  text(0, 'II'); // little-endian
  u16(2, 42);
  u32(4, 8); // first directory
  u16(8, 2);
  entry(10, 0x8769, LONG, 1, 38); // Exif directory
  entry(22, 0x8825, LONG, 1, 96); // GPS directory
  u16(38, 2);
  entry(40, 0x9003, ASCII, 20, 68); // DateTimeOriginal
  entry(52, 0x9011, ASCII, 7, 88); // OffsetTimeOriginal
  text(68, `${date} ${time}`);
  text(88, offset);
  u16(96, 4);
  entry(98, 1, ASCII, 2, position.lat < 0 ? 'S' : 'N');
  entry(110, 2, RATIONAL, 3, 150);
  entry(122, 3, ASCII, 2, position.lng < 0 ? 'W' : 'E');
  entry(134, 4, RATIONAL, 3, 174);
  dms(150, position.lat);
  dms(174, position.lng);
  return out;
}

/** The JPEG with the Exif segment placed straight after its start marker. */
export function addExif(jpeg: Blob, position: LatLng, takenAt: Date): File {
  const parts = [jpeg.slice(0, 2), exifSegment(position, takenAt), jpeg.slice(2)];
  return new File(parts, 'site-photo.jpg', { type: 'image/jpeg' });
}
