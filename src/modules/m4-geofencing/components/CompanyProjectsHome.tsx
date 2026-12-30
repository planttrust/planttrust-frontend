'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { checkLocation, listMyProjects } from '../api';
import type { LatLng, ProjectDetail, ProjectStatus } from '../types';
import {
  DOCUMENT_TYPE_LABELS,
  STATUS_LABELS,
  formatDate,
  formatHectares,
  formatLkr,
} from './formParts';
import { LandMap, type MapShape } from './LandMap';
import { PhotoCheck } from './PhotoCheck';

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; projects: ProjectDetail[] };

const STATUS_CLASSES: Record<ProjectStatus, string> = {
  draft: 'bg-background text-muted',
  open: 'bg-tint text-brand',
  funded: 'bg-[#e7f0fb] text-[#1d4f86]',
  completed: 'bg-background text-ink',
};

function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-caption font-bold whitespace-nowrap ${STATUS_CLASSES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

/** Company dashboard: the company's projects on a land map, with each project's details. */
export function CompanyProjectsHome() {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listMyProjects(controller.signal)
      .then((projects) => {
        setState({ kind: 'ready', projects });
        setSelectedId((id) => id ?? projects[0]?.id ?? null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof ApiError && err.status === 0
            ? err.message
            : "Your projects can't be loaded right now.";
        setState({ kind: 'error', message });
      });
    return () => controller.abort();
  }, [attempt]);

  const projects = useMemo(() => (state.kind === 'ready' ? state.projects : []), [state]);
  const shapes = useMemo<MapShape[]>(
    () => projects.map((p) => ({ id: p.id, label: p.title, boundary: p.boundary })),
    [projects],
  );
  const selected = projects.find((p) => p.id === selectedId) ?? null;

  return (
    <main className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-5 py-8 md:px-12 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-caption font-bold tracking-[1.8px] text-brand">COMPANY PORTAL</span>
          <h1 className="mt-1 text-title">My projects</h1>
          <p className="text-muted">Your registered land, its boundary and what investors see.</p>
        </div>
        <Link href="/company/projects/new" className={buttonClasses('primary')}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Register a project
        </Link>
      </div>

      {state.kind === 'loading' && (
        <div aria-busy="true" className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <span className="sr-only" role="status">
            Loading your projects…
          </span>
          <div className="h-[420px] animate-pulse rounded-[16px] bg-surface motion-reduce:animate-none" />
          <div className="h-[420px] animate-pulse rounded-[16px] bg-surface motion-reduce:animate-none" />
        </div>
      )}

      {state.kind === 'error' && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-[16px] border border-border bg-surface p-6"
        >
          <p>{state.message}</p>
          <Button
            variant="secondary"
            onClick={() => {
              setState({ kind: 'loading' });
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </Button>
        </div>
      )}

      {state.kind === 'ready' && projects.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-[16px] border border-dashed border-border bg-surface p-8">
          <h2 className="text-heading">No projects yet</h2>
          <p className="text-muted">
            Register your first project: describe it, draw your land on the map and set the funding
            goal. Every registration goes on the public record.
          </p>
          <Link href="/company/projects/new" className={buttonClasses('primary')}>
            Register a project
          </Link>
        </div>
      )}

      {state.kind === 'ready' && projects.length > 0 && (
        <>
          <Stats projects={projects} />
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <LandMap
              label="Map of your project land"
              shapes={shapes}
              selectedId={selectedId}
              onSelect={setSelectedId}
              className="h-[340px] lg:h-[460px]"
            />
            <ProjectList projects={projects} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
          {selected && <ProjectDetails key={selected.id} project={selected} />}
        </>
      )}
    </main>
  );
}

function Stats({ projects }: { projects: ProjectDetail[] }) {
  const open = projects.filter((p) => p.status === 'open').length;
  const goal = projects.reduce((sum, p) => sum + p.fundingGoal, 0);
  const land = projects.reduce((sum, p) => sum + p.areaHectares, 0);
  const items = [
    { label: 'Projects', value: String(projects.length) },
    { label: 'Open for investment', value: String(open) },
    { label: 'Total funding goal', value: formatLkr(goal) },
    { label: 'Registered land', value: formatHectares(land) },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-[16px] border border-border bg-surface p-4">
          <dt className="text-caption text-muted">{item.label}</dt>
          <dd className="mt-1 text-heading">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProjectList({
  projects,
  selectedId,
  onSelect,
}: {
  projects: ProjectDetail[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ul
      aria-label="Your projects"
      className="flex max-h-[460px] flex-col gap-2 overflow-y-auto rounded-[16px] border border-border bg-surface p-2"
    >
      {projects.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            aria-pressed={p.id === selectedId}
            onClick={() => onSelect(p.id)}
            className="flex w-full flex-col gap-1 rounded-[12px] border border-transparent p-3 text-left transition-colors hover:bg-tint aria-pressed:border-brand aria-pressed:bg-tint"
          >
            <span className="flex w-full items-start justify-between gap-3">
              <span className="text-label">{p.title}</span>
              <StatusBadge status={p.status} />
            </span>
            <span className="text-caption text-muted">
              {p.cropType} · {p.location}, {p.district} · {formatHectares(p.areaHectares)}
            </span>
            <span className="text-caption text-muted">Goal {formatLkr(p.fundingGoal)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function ProjectDetails({ project: p }: { project: ProjectDetail }) {
  return (
    <section
      aria-labelledby="project-details-title"
      className="grid gap-6 rounded-[20px] border border-border bg-surface p-6 lg:grid-cols-[1.4fr_1fr]"
    >
      <div className="flex flex-col gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={p.status} />
            <RecordBadge anchorId={p.anchorId} />
          </div>
          <h2 id="project-details-title" className="mt-2 text-title">
            {p.title}
          </h2>
          <p className="text-muted">
            {p.location}, {p.district} · registered {formatDate(p.createdAt)}
          </p>
        </div>
        {p.photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- the photo can be on any host
          <img src={p.photoUrl} alt="" className="max-h-64 w-full rounded-[16px] object-cover" />
        )}
        <p className="whitespace-pre-line">{p.description}</p>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
          <Fact label="Crop" value={p.cropType} />
          <Fact label="Land area" value={formatHectares(p.areaHectares)} />
          <Fact label="Funding goal" value={formatLkr(p.fundingGoal)} />
          <Fact label="Expected return" value={`${p.expectedReturnPct}% a year`} />
          <Fact label="Duration" value={`${p.durationMonths} months`} />
          <Fact
            label="Land centre"
            value={`${p.centroid.lat.toFixed(5)}, ${p.centroid.lng.toFixed(5)}`}
          />
        </dl>

        <div>
          <h3 className="text-heading">Milestones</h3>
          {p.milestones.length === 0 ? (
            <p className="text-muted">No milestones added.</p>
          ) : (
            <ol className="mt-2 flex flex-col gap-2">
              {p.milestones.map((m, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-tint text-caption font-bold text-brand">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-label">
                      {m.title}{' '}
                      <span className="font-normal text-muted">· {formatDate(m.targetDate)}</span>
                    </p>
                    {m.description && <p className="text-muted">{m.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div>
          <h3 className="text-heading">Risks</h3>
          <p className="whitespace-pre-line text-muted">{p.risks || 'No risks listed.'}</p>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <h3 className="text-heading">Land documents</h3>
          {p.documents.length === 0 ? (
            <p className="text-muted">No documents added.</p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2">
              {p.documents.map((d) => (
                <li key={d.id} className="rounded-[12px] border border-border p-3">
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-label text-brand underline-offset-2 hover:underline"
                  >
                    {d.name}
                  </a>
                  <p className="text-caption text-muted">
                    {DOCUMENT_TYPE_LABELS[d.documentType]} · added {formatDate(d.uploadedAt)}
                  </p>
                  <p className="font-mono text-caption break-all text-muted" title={d.fileHash}>
                    SHA-256 {d.fileHash.slice(0, 16)}…
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <PhotoCheck projectId={p.id} />
        <LocationChecker project={p} />
      </div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-caption text-muted">{label}</dt>
      <dd className="text-label">{value}</dd>
    </div>
  );
}

function RecordBadge({ anchorId }: { anchorId: string | null }) {
  if (!anchorId) {
    return (
      <span className="rounded-full bg-[#fdf3e1] px-2.5 py-0.5 text-caption font-bold text-[#8a5a00]">
        Waiting for the public record
      </span>
    );
  }
  return (
    <span
      title={`Audit record ${anchorId}`}
      className="flex items-center gap-1 rounded-full bg-tint px-2.5 py-0.5 text-caption font-bold text-brand"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="M5 12l5 5 9-10" />
      </svg>
      On the public record
    </span>
  );
}

/** Geofencing check: is a location (e.g. where a photo was taken) inside the project's land? */
function LocationChecker({ project }: { project: ProjectDetail }) {
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ point: LatLng; inside: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const point = { lat: Number(lat), lng: Number(lng) };
    if (
      lat.trim() === '' ||
      lng.trim() === '' ||
      !Number.isFinite(point.lat) ||
      !Number.isFinite(point.lng) ||
      Math.abs(point.lat) > 90 ||
      Math.abs(point.lng) > 180
    ) {
      setError('Enter a latitude (-90 to 90) and a longitude (-180 to 180).');
      setResult(null);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await checkLocation(project.id, point);
      setResult({ point, inside: res.inside });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'The check failed. Please try again.');
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-3 rounded-[16px] bg-background p-4"
    >
      <div>
        <h3 className="text-heading">Check a location</h3>
        <p className="text-caption text-muted">
          Is a GPS point, such as where a site photo was taken, inside this land?
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Latitude"
          inputMode="decimal"
          placeholder={project.centroid.lat.toFixed(5)}
          value={lat}
          onChange={(e) => setLat(e.target.value)}
        />
        <Field
          label="Longitude"
          inputMode="decimal"
          placeholder={project.centroid.lng.toFixed(5)}
          value={lng}
          onChange={(e) => setLng(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="secondary" disabled={busy}>
          {busy ? 'Checking…' : 'Check'}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setLat(project.centroid.lat.toFixed(6));
            setLng(project.centroid.lng.toFixed(6));
          }}
        >
          Use land centre
        </Button>
      </div>
      <div aria-live="polite">
        {error && <p className="text-label text-red-700">{error}</p>}
        {result && (
          <p className={`text-label ${result.inside ? 'text-brand' : 'text-red-700'}`}>
            {result.inside
              ? `${result.point.lat}, ${result.point.lng} is inside the land boundary.`
              : `${result.point.lat}, ${result.point.lng} is outside the land boundary.`}
          </p>
        )}
      </div>
    </form>
  );
}
