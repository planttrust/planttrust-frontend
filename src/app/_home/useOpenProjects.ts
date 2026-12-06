'use client';

import { useEffect, useState } from 'react';
import { listListings } from '@/modules/m2-marketplace/api';
import type { Listing } from '@/modules/m2-marketplace/types';

export type OpenProjectsState =
  { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; projects: Listing[] };

// Shared while a request is in flight, so several components on the page make one call.
// Cleared once it settles, so the next visit gets fresh data.
let inFlight: Promise<Listing[]> | null = null;

function loadOpenProjects() {
  inFlight ??= listListings()
    .then((all) => all.filter((p) => p.status === 'open'))
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/** Open marketplace projects from the backend. */
export function useOpenProjects(): OpenProjectsState {
  const [state, setState] = useState<OpenProjectsState>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    loadOpenProjects().then(
      (projects) => active && setState({ kind: 'ready', projects }),
      () => active && setState({ kind: 'error' }),
    );
    return () => {
      active = false;
    };
  }, []);

  return state;
}

/** "Location, District", without repeating the district when the location already names it. */
export function placeName(p: Pick<Listing, 'location' | 'district'>) {
  return p.location.includes(p.district) ? p.location : `${p.location}, ${p.district}`;
}
