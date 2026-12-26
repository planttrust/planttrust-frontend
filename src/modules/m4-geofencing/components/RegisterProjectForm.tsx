'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ApiError } from '@/shared/api/client';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { registerProject } from '../api';
import { areaHectares, areaWarning, boundaryProblems, closeRing, shapeProblems } from '../geometry';
import {
  SRI_LANKA_DISTRICTS,
  type LatLng,
  type ProjectDetail,
  type ProjectDocumentType,
  type RegisterProjectInput,
} from '../types';
import {
  DOCUMENT_TYPE_LABELS,
  SelectField,
  TextAreaField,
  formatDate,
  formatHectares,
  formatLkr,
} from './formParts';
import { LandMap } from './LandMap';

const STEPS = [
  'Project & photo',
  'Land & location',
  'Documents',
  'Funding & terms',
  'Milestones & risks',
  'Review',
] as const;

const CROPS = ['Tea', 'Cinnamon', 'Coconut', 'Rubber', 'Pepper', 'Paddy', 'Cashew', 'Mango'];

interface DocumentDraft {
  key: number;
  documentType: ProjectDocumentType;
  name: string;
  url: string;
  fileName: string;
  fileHash: string;
}

interface MilestoneDraft {
  key: number;
  title: string;
  targetDate: string;
  description: string;
}

interface Draft {
  title: string;
  description: string;
  cropType: string;
  photoUrl: string;
  location: string;
  district: string;
  points: LatLng[];
  documents: DocumentDraft[];
  fundingGoal: string;
  expectedReturnPct: string;
  durationMonths: string;
  milestones: MilestoneDraft[];
  risks: string;
  status: 'open' | 'draft';
}

const EMPTY: Draft = {
  title: '',
  description: '',
  cropType: '',
  photoUrl: '',
  location: '',
  district: '',
  points: [],
  documents: [],
  fundingGoal: '',
  expectedReturnPct: '',
  durationMonths: '',
  milestones: [],
  risks: '',
  status: 'open',
};

type Errors = Record<string, string>;

const isUrl = (s: string) => {
  try {
    const url = new URL(s);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const isNumber = (s: string) => s.trim() !== '' && Number.isFinite(Number(s));

/** What is missing or wrong on one step. Keys are field names, or `doc-<key>-<field>` in lists. */
function validateStep(step: number, d: Draft): Errors {
  const e: Errors = {};
  if (step === 0) {
    const title = d.title.trim();
    if (title.length < 3 || title.length > 120) e.title = 'Use 3 to 120 characters.';
    if (!d.description.trim()) e.description = 'Describe the project.';
    else if (d.description.length > 5000) e.description = 'Use at most 5000 characters.';
    if (!d.cropType.trim()) e.cropType = 'Enter the crop.';
    if (d.photoUrl.trim() && !isUrl(d.photoUrl.trim()))
      e.photoUrl = 'Enter a full link (https://…).';
  }
  if (step === 1) {
    if (!d.location.trim()) e.location = 'Enter the town or estate name.';
    if (!d.district) e.district = 'Choose the district.';
    const problems = boundaryProblems(d.points);
    if (problems.length > 0) e.boundary = problems[0];
  }
  if (step === 2) {
    for (const doc of d.documents) {
      if (!doc.name.trim()) e[`doc-${doc.key}-name`] = 'Enter a name.';
      if (!doc.fileHash) e[`doc-${doc.key}-file`] = 'Choose the file.';
      if (!isUrl(doc.url.trim())) e[`doc-${doc.key}-url`] = 'Enter a full link (https://…).';
    }
  }
  if (step === 3) {
    const goal = Number(d.fundingGoal);
    if (!isNumber(d.fundingGoal) || goal <= 0) e.fundingGoal = 'Enter an amount above 0.';
    else if (!/^\d+(\.\d{1,2})?$/.test(d.fundingGoal.trim()))
      e.fundingGoal = 'Use digits only, with at most 2 decimal places.';
    else if (goal > 999_999_999_999) e.fundingGoal = 'That amount is too large.';
    const ret = Number(d.expectedReturnPct);
    if (!isNumber(d.expectedReturnPct) || ret < 0 || ret > 100)
      e.expectedReturnPct = 'Enter a percentage from 0 to 100.';
    const months = Number(d.durationMonths);
    if (!isNumber(d.durationMonths) || !Number.isInteger(months) || months < 1 || months > 360)
      e.durationMonths = 'Enter whole months from 1 to 360.';
  }
  if (step === 4) {
    for (const m of d.milestones) {
      if (!m.title.trim()) e[`ms-${m.key}-title`] = 'Enter a title.';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(m.targetDate)) e[`ms-${m.key}-date`] = 'Choose a date.';
    }
  }
  return e;
}

function toInput(d: Draft): RegisterProjectInput {
  return {
    title: d.title.trim(),
    description: d.description.trim(),
    cropType: d.cropType.trim(),
    ...(d.photoUrl.trim() ? { photoUrl: d.photoUrl.trim() } : {}),
    location: d.location.trim(),
    district: d.district,
    boundary: closeRing(d.points),
    documents: d.documents.map((doc) => ({
      documentType: doc.documentType,
      name: doc.name.trim(),
      url: doc.url.trim(),
      fileHash: doc.fileHash,
    })),
    fundingGoal: Number(d.fundingGoal),
    expectedReturnPct: Number(d.expectedReturnPct),
    durationMonths: Number(d.durationMonths),
    milestones: d.milestones.map((m) => ({
      title: m.title.trim(),
      targetDate: m.targetDate,
      ...(m.description.trim() ? { description: m.description.trim() } : {}),
    })),
    risks: d.risks.trim(),
    status: d.status,
  };
}

/** SHA-256 of a file, as 64 lowercase hex characters (computed in the browser). */
async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** The backend's 400 details (z.flattenError) as lines a person can read. */
function serverProblems(err: ApiError): string[] {
  const details = err.details as
    { formErrors?: string[]; fieldErrors?: Record<string, string[]> } | undefined;
  if (!details) return [];
  const lines = [...(details.formErrors ?? [])];
  for (const [field, messages] of Object.entries(details.fieldErrors ?? {})) {
    for (const message of messages) lines.push(`${field}: ${message}`);
  }
  return lines;
}

/** Register project: six steps, then POST /api/geofencing/projects. */
export function RegisterProjectForm() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{ message: string; lines: string[] } | null>(null);
  const [created, setCreated] = useState<ProjectDetail | null>(null);
  const nextKey = useRef(1);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  // Errors appear on Continue. Each one then goes as soon as its field is fixed.
  const current = validateStep(step, draft);
  const shownErrors: Errors = {};
  for (const key of Object.keys(errors)) {
    if (current[key]) shownErrors[key] = current[key];
  }

  function goTo(target: number) {
    setErrors({});
    setStep(target);
    setReached((r) => Math.max(r, target));
    // Move focus to the new step's heading so keyboard and screen reader users follow along.
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function onNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateStep(step, draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (step < STEPS.length - 1) goTo(step + 1);
    else void submit();
  }

  async function submit() {
    // Check every step again, and go back to the first one with a problem.
    for (let s = 0; s < STEPS.length - 1; s++) {
      const found = validateStep(s, draft);
      if (Object.keys(found).length > 0) {
        goTo(s);
        setErrors(found);
        return;
      }
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      setCreated(await registerProject(toInput(draft)));
    } catch (err) {
      if (err instanceof ApiError) {
        const message =
          err.status === 403
            ? 'Your company must be verified before it can register projects. Please contact an administrator.'
            : err.status === 400
              ? 'Some details were not accepted:'
              : err.message;
        setSubmitError({ message, lines: err.status === 400 ? serverProblems(err) : [] });
      } else {
        setSubmitError({ message: 'Something went wrong. Please try again.', lines: [] });
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (created) return <Registered project={created} />;

  return (
    <main className="mx-auto flex w-full max-w-[1100px] flex-col gap-6 px-5 py-8 md:px-12 md:py-10">
      <div>
        <Link href="/company/projects" className="text-label text-brand">
          ← My projects
        </Link>
        <h1 className="mt-2 text-title">Register a project</h1>
      </div>

      <nav aria-label="Registration steps">
        <ol className="grid grid-cols-3 gap-2 md:grid-cols-6">
          {STEPS.map((name, i) => {
            const state = i === step ? 'current' : i <= reached ? 'done' : 'todo';
            return (
              <li key={name}>
                <button
                  type="button"
                  disabled={i > reached}
                  aria-current={i === step ? 'step' : undefined}
                  onClick={() => goTo(i)}
                  className={`flex w-full flex-col items-start gap-1 rounded-[12px] border p-2.5 text-left transition-colors disabled:cursor-not-allowed ${
                    state === 'current'
                      ? 'border-brand bg-tint'
                      : state === 'done'
                        ? 'border-border bg-surface hover:bg-tint'
                        : 'border-border bg-surface opacity-60'
                  }`}
                >
                  <span className="text-caption font-bold text-brand">Step {i + 1}</span>
                  <span className="text-label">{name}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <form
        onSubmit={onNext}
        noValidate
        className="flex flex-col gap-5 rounded-[20px] border border-border bg-surface p-5 sm:p-8"
      >
        <h2 ref={headingRef} tabIndex={-1} className="text-heading outline-none">
          {step + 1}. {STEPS[step]}
        </h2>

        {step === 0 && <ProjectStep draft={draft} update={update} errors={shownErrors} />}
        {step === 1 && <LandStep draft={draft} update={update} errors={shownErrors} />}
        {step === 2 && (
          <DocumentsStep
            draft={draft}
            update={update}
            apply={setDraft}
            errors={shownErrors}
            newKey={() => nextKey.current++}
          />
        )}
        {step === 3 && <FundingStep draft={draft} update={update} errors={shownErrors} />}
        {step === 4 && (
          <MilestonesStep
            draft={draft}
            update={update}
            errors={shownErrors}
            newKey={() => nextKey.current++}
          />
        )}
        {step === 5 && <ReviewStep draft={draft} update={update} onEdit={goTo} />}

        {Object.keys(shownErrors).length > 0 && (
          <p role="alert" className="text-label text-red-700">
            Please fix the highlighted fields to continue.
          </p>
        )}
        {submitError && (
          <div role="alert" className="rounded-[12px] border border-red-700/30 bg-red-50 p-4">
            <p className="text-label text-red-700">{submitError.message}</p>
            {submitError.lines.length > 0 && (
              <ul className="mt-1 list-disc pl-5 text-red-700">
                {submitError.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-5">
          <Button variant="secondary" disabled={step === 0} onClick={() => goTo(step - 1)}>
            Back
          </Button>
          <Button type="submit" disabled={submitting}>
            {step < STEPS.length - 1
              ? 'Continue'
              : submitting
                ? 'Registering…'
                : draft.status === 'open'
                  ? 'Register and open for investment'
                  : 'Save as draft'}
          </Button>
        </div>
      </form>
    </main>
  );
}

interface StepProps {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  errors: Errors;
}

function ProjectStep({ draft, update, errors }: StepProps) {
  return (
    <>
      <Field
        label="Project title"
        value={draft.title}
        maxLength={120}
        error={errors.title}
        onChange={(e) => update({ title: e.target.value })}
      />
      <TextAreaField
        label="Description"
        hint="What will be grown, how the land is managed, and what investors fund."
        value={draft.description}
        maxLength={5000}
        rows={5}
        error={errors.description}
        onChange={(e) => update({ description: e.target.value })}
      />
      <Field
        label="Crop"
        list="m4-crops"
        value={draft.cropType}
        maxLength={60}
        error={errors.cropType}
        onChange={(e) => update({ cropType: e.target.value })}
      />
      <datalist id="m4-crops">
        {CROPS.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <Field
        label="Photo link (optional)"
        type="url"
        placeholder="https://…"
        hint="A link to a photo of the land. It is shown on the project card."
        value={draft.photoUrl}
        error={errors.photoUrl}
        onChange={(e) => update({ photoUrl: e.target.value })}
      />
    </>
  );
}

function LandStep({ draft, update, errors }: StepProps) {
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [pointError, setPointError] = useState<string | null>(null);
  const points = draft.points;
  const area = shapeProblems(points).length === 0 ? areaHectares(points) : null;
  const warning = areaWarning(points);

  function addTyped() {
    const p = { lat: Number(lat), lng: Number(lng) };
    if (!isNumber(lat) || !isNumber(lng) || Math.abs(p.lat) > 90 || Math.abs(p.lng) > 180) {
      setPointError('Enter a latitude (-90 to 90) and a longitude (-180 to 180).');
      return;
    }
    setPointError(null);
    update({ points: [...points, p] });
    setLat('');
    setLng('');
  }

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Town or estate"
          value={draft.location}
          maxLength={120}
          error={errors.location}
          onChange={(e) => update({ location: e.target.value })}
        />
        <SelectField
          label="District"
          value={draft.district}
          error={errors.district}
          onChange={(e) => update({ district: e.target.value })}
        >
          <option value="">Choose a district</option>
          {SRI_LANKA_DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-label">Land boundary</h3>
        <p id="boundary-help" className="text-caption text-muted">
          Zoom in to your land and click each corner in order around it. The shape closes itself.
          You can also type the GPS coordinates of each corner below.
        </p>
        <LandMap
          label="Map for drawing the land boundary"
          drawing={{ points, onChange: (next) => update({ points: next }) }}
          className="h-[380px] md:h-[440px]"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            disabled={points.length === 0}
            onClick={() => update({ points: points.slice(0, -1) })}
            className="min-h-10 py-2"
          >
            Undo last corner
          </Button>
          <Button
            variant="secondary"
            disabled={points.length === 0}
            onClick={() => update({ points: [] })}
            className="min-h-10 py-2"
          >
            Clear
          </Button>
          <span className="text-label" aria-live="polite">
            {points.length} corner{points.length === 1 ? '' : 's'}
            {area !== null && ` · about ${formatHectares(area)}`}
          </span>
        </div>
        {errors.boundary && (
          <p role="alert" className="text-label text-red-700">
            {errors.boundary}
          </p>
        )}
        {warning && <AreaWarning text={warning} />}
      </div>

      <details className="rounded-[12px] border border-border p-4">
        <summary className="cursor-pointer text-label">Type corner coordinates</summary>
        <div className="mt-3 grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Field
            label="Latitude"
            inputMode="decimal"
            placeholder="6.9497"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
          />
          <Field
            label="Longitude"
            inputMode="decimal"
            placeholder="80.7891"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
          />
          <Button variant="secondary" onClick={addTyped} className="sm:mt-[26px]">
            Add corner
          </Button>
        </div>
        {pointError && <p className="mt-2 text-label text-red-700">{pointError}</p>}
        {points.length > 0 && (
          <ol className="mt-3 flex flex-col gap-1">
            {points.map((p, i) => (
              <li key={`${i}-${p.lat}-${p.lng}`} className="flex items-center gap-3 text-label">
                <span className="w-6 text-brand">{i + 1}.</span>
                <span className="font-mono font-normal">
                  {p.lat.toFixed(6)}, {p.lng.toFixed(6)}
                </span>
                <button
                  type="button"
                  className="text-caption text-red-700 underline"
                  onClick={() => update({ points: points.filter((_, j) => j !== i) })}
                  aria-label={`Remove corner ${i + 1}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ol>
        )}
      </details>
    </>
  );
}

function DocumentsStep({
  draft,
  update,
  apply,
  errors,
  newKey,
}: StepProps & { apply: (fn: (d: Draft) => Draft) => void; newKey: () => number }) {
  const [hashing, setHashing] = useState<number | null>(null);
  const [hashErrors, setHashErrors] = useState<Record<number, string>>({});

  // Works on the latest draft, because the file fingerprint arrives after an await.
  const change = (
    key: number,
    patch: Partial<DocumentDraft> | ((d: DocumentDraft) => DocumentDraft),
  ) =>
    apply((current) => ({
      ...current,
      documents: current.documents.map((d) =>
        d.key !== key ? d : typeof patch === 'function' ? patch(d) : { ...d, ...patch },
      ),
    }));

  async function onFile(key: number, file: File | undefined) {
    if (!file) return;
    setHashing(key);
    setHashErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    try {
      const fileHash = await sha256Hex(file);
      change(key, (d) => ({
        ...d,
        fileHash,
        fileName: file.name,
        name: d.name.trim() ? d.name : file.name.replace(/\.[^.]+$/, ''),
      }));
    } catch {
      // Clear any earlier fingerprint, so the old file's hash is never sent for this one.
      change(key, { fileHash: '', fileName: '' });
      setHashErrors((prev) => ({
        ...prev,
        [key]: "This file's fingerprint couldn't be worked out. Please choose the file again.",
      }));
    } finally {
      setHashing(null);
    }
  }

  return (
    <>
      <p className="text-muted">
        Add your land deed, survey plan or other proof of ownership. The file&apos;s fingerprint
        (SHA-256) is worked out on this device and goes on the public record, so anyone can later
        check the document wasn&apos;t changed. The file itself is not sent. You can leave this step
        empty for now.
      </p>

      {draft.documents.map((doc, i) => (
        <fieldset
          key={doc.key}
          className="flex flex-col gap-4 rounded-[12px] border border-border p-4"
        >
          <legend className="px-1 text-label">Document {i + 1}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Type"
              value={doc.documentType}
              onChange={(e) =>
                change(doc.key, { documentType: e.target.value as ProjectDocumentType })
              }
            >
              {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>
            <Field
              label="Name"
              value={doc.name}
              maxLength={200}
              error={errors[`doc-${doc.key}-name`]}
              onChange={(e) => change(doc.key, { name: e.target.value })}
            />
          </div>
          <Field
            label="File (JPEG, PNG or PDF)"
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            className="file:mr-3 file:rounded-md file:border-0 file:bg-tint file:px-3 file:py-1 file:font-bold file:text-brand"
            hint={
              hashing === doc.key
                ? 'Working out the fingerprint…'
                : doc.fileHash
                  ? `${doc.fileName} · SHA-256 ${doc.fileHash.slice(0, 16)}…`
                  : undefined
            }
            error={hashErrors[doc.key] ?? errors[`doc-${doc.key}-file`]}
            onChange={(e) => void onFile(doc.key, e.target.files?.[0])}
          />
          <Field
            label="Link to the document"
            type="url"
            placeholder="https://…"
            hint="Where reviewers can open it, for example a shared drive link."
            value={doc.url}
            error={errors[`doc-${doc.key}-url`]}
            onChange={(e) => change(doc.key, { url: e.target.value })}
          />
          <Button
            variant="secondary"
            className="self-start"
            onClick={() => update({ documents: draft.documents.filter((d) => d.key !== doc.key) })}
          >
            Remove document
          </Button>
        </fieldset>
      ))}

      {draft.documents.length < 20 && (
        <Button
          variant="secondary"
          className="self-start"
          onClick={() =>
            update({
              documents: [
                ...draft.documents,
                {
                  key: newKey(),
                  documentType: draft.documents.length === 0 ? 'LAND_DEED' : 'SURVEY_PLAN',
                  name: '',
                  url: '',
                  fileName: '',
                  fileHash: '',
                },
              ],
            })
          }
        >
          Add a document
        </Button>
      )}
    </>
  );
}

function FundingStep({ draft, update, errors }: StepProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <Field
        label="Funding goal (LKR)"
        inputMode="decimal"
        placeholder="12000000"
        value={draft.fundingGoal}
        error={errors.fundingGoal}
        hint={
          isNumber(draft.fundingGoal) && !errors.fundingGoal
            ? formatLkr(Number(draft.fundingGoal))
            : undefined
        }
        onChange={(e) => update({ fundingGoal: e.target.value.replace(/[,\s]/g, '') })}
      />
      <Field
        label="Expected return (% a year)"
        inputMode="decimal"
        placeholder="12"
        value={draft.expectedReturnPct}
        error={errors.expectedReturnPct}
        onChange={(e) => update({ expectedReturnPct: e.target.value })}
      />
      <Field
        label="Duration (months)"
        inputMode="numeric"
        placeholder="36"
        value={draft.durationMonths}
        error={errors.durationMonths}
        onChange={(e) => update({ durationMonths: e.target.value })}
      />
    </div>
  );
}

function MilestonesStep({ draft, update, errors, newKey }: StepProps & { newKey: () => number }) {
  const change = (key: number, patch: Partial<MilestoneDraft>) =>
    update({ milestones: draft.milestones.map((m) => (m.key === key ? { ...m, ...patch } : m)) });

  return (
    <>
      <div className="flex flex-col gap-4">
        <h3 className="text-label">Milestones</h3>
        <p className="text-caption text-muted">
          The steps investors can follow, such as land clearing, planting and first harvest. You
          will send photo evidence for each one later.
        </p>
        {draft.milestones.map((m, i) => (
          <fieldset
            key={m.key}
            className="flex flex-col gap-4 rounded-[12px] border border-border p-4"
          >
            <legend className="px-1 text-label">Milestone {i + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
              <Field
                label="Title"
                value={m.title}
                maxLength={200}
                error={errors[`ms-${m.key}-title`]}
                onChange={(e) => change(m.key, { title: e.target.value })}
              />
              <Field
                label="Target date"
                type="date"
                value={m.targetDate}
                error={errors[`ms-${m.key}-date`]}
                onChange={(e) => change(m.key, { targetDate: e.target.value })}
              />
            </div>
            <Field
              label="Details (optional)"
              value={m.description}
              maxLength={2000}
              onChange={(e) => change(m.key, { description: e.target.value })}
            />
            <Button
              variant="secondary"
              className="self-start"
              onClick={() =>
                update({ milestones: draft.milestones.filter((x) => x.key !== m.key) })
              }
            >
              Remove milestone
            </Button>
          </fieldset>
        ))}
        {draft.milestones.length < 50 && (
          <Button
            variant="secondary"
            className="self-start"
            onClick={() =>
              update({
                milestones: [
                  ...draft.milestones,
                  { key: newKey(), title: '', targetDate: '', description: '' },
                ],
              })
            }
          >
            Add a milestone
          </Button>
        )}
      </div>
      <TextAreaField
        label="Risks (optional)"
        hint="For example weather, crop disease or price changes, and how you manage them."
        value={draft.risks}
        maxLength={5000}
        onChange={(e) => update({ risks: e.target.value })}
      />
    </>
  );
}

function ReviewStep({
  draft,
  update,
  onEdit,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  onEdit: (step: number) => void;
}) {
  const area = areaHectares(draft.points);
  const warning = areaWarning(draft.points);
  return (
    <>
      <ReviewSection title="Project & photo" onEdit={() => onEdit(0)}>
        <Row label="Title" value={draft.title} />
        <Row label="Crop" value={draft.cropType} />
        <Row label="Photo" value={draft.photoUrl || 'None'} />
        <Row label="Description" value={draft.description} />
      </ReviewSection>
      <ReviewSection title="Land & location" onEdit={() => onEdit(1)}>
        <Row label="Place" value={`${draft.location}, ${draft.district}`} />
        <Row
          label="Boundary"
          value={`${draft.points.length} corners · about ${formatHectares(area)}`}
        />
        {warning && <AreaWarning text={warning} />}
      </ReviewSection>
      <ReviewSection title="Documents" onEdit={() => onEdit(2)}>
        {draft.documents.length === 0 ? (
          <Row label="Documents" value="None yet" />
        ) : (
          draft.documents.map((d) => (
            <Row key={d.key} label={DOCUMENT_TYPE_LABELS[d.documentType]} value={d.name} />
          ))
        )}
      </ReviewSection>
      <ReviewSection title="Funding & terms" onEdit={() => onEdit(3)}>
        <Row label="Funding goal" value={formatLkr(Number(draft.fundingGoal))} />
        <Row label="Expected return" value={`${draft.expectedReturnPct}% a year`} />
        <Row label="Duration" value={`${draft.durationMonths} months`} />
      </ReviewSection>
      <ReviewSection title="Milestones & risks" onEdit={() => onEdit(4)}>
        {draft.milestones.length === 0 ? (
          <Row label="Milestones" value="None" />
        ) : (
          draft.milestones.map((m, i) => (
            <Row
              key={m.key}
              label={`Milestone ${i + 1}`}
              value={`${m.title} · ${formatDate(m.targetDate)}`}
            />
          ))
        )}
        <Row label="Risks" value={draft.risks || 'None listed'} />
      </ReviewSection>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-label">When you register</legend>
        <p className="mb-2 text-caption text-muted">
          Either way, the registration goes on the public record.
        </p>
        {(
          [
            ['open', 'Open for investment', 'Investors can see the project in Explore projects.'],
            [
              'draft',
              'Save as draft',
              "The project isn't shown in Explore projects. Opening a draft for investment isn't available yet.",
            ],
          ] as const
        ).map(([value, title, help]) => (
          <label
            key={value}
            className={`flex cursor-pointer gap-3 rounded-[12px] border p-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${
              draft.status === value ? 'border-brand bg-tint' : 'border-border'
            }`}
          >
            <input
              type="radio"
              name="status"
              value={value}
              checked={draft.status === value}
              onChange={() => update({ status: value })}
              className="mt-1 accent-[var(--color-brand)]"
            />
            <span>
              <span className="block text-label">{title}</span>
              <span className="text-muted">{help}</span>
            </span>
          </label>
        ))}
      </fieldset>
    </>
  );
}

function AreaWarning({ text }: { text: string }) {
  return (
    <p role="status" className="rounded-[12px] bg-[#fdf3e1] p-3 text-label text-[#8a5a00]">
      {text}
    </p>
  );
}

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[12px] border border-border p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-label">{title}</h3>
        <button type="button" onClick={onEdit} className="text-label text-brand underline">
          Edit<span className="sr-only"> {title}</span>
        </button>
      </div>
      <dl className="flex flex-col gap-1.5">{children}</dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[180px_1fr]">
      <dt className="text-muted">{label}</dt>
      <dd className="break-words whitespace-pre-line">{value}</dd>
    </div>
  );
}

function Registered({ project }: { project: ProjectDetail }) {
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col items-start gap-4 px-5 py-12 md:px-12">
      <span className="grid size-12 place-items-center rounded-full bg-tint text-brand">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M5 12l5 5 9-10" />
        </svg>
      </span>
      <h1 className="text-title" tabIndex={-1} ref={(el) => el?.focus()}>
        {project.status === 'draft' ? 'Project saved as a draft' : 'Project registered'}
      </h1>
      <p className="text-muted">
        <strong className="text-ink">{project.title}</strong> covers{' '}
        {formatHectares(project.areaHectares)} in {project.location}, {project.district}.
      </p>
      <p className="text-muted">
        {project.anchorId
          ? 'Its registration is on the public record, so investors and regulators can check it.'
          : "It's saved, but it isn't on the public record yet."}
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/company/projects" className={buttonClasses('primary')}>
          Go to my projects
        </Link>
        <a href="/company/projects/new" className={buttonClasses('secondary')}>
          Register another
        </a>
      </div>
    </main>
  );
}
