'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowRight,
  Sprout,
  Search,
  SlidersHorizontal,
  MapPin,
  TrendingUp,
  Clock,
  Leaf,
} from 'lucide-react';
import { ApiError } from '@/shared/api/client';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { listListings } from '../api';
import { formatLkr, fundingProgress, statusLabel } from '../format';
import type { Listing } from '../types';

type SortOption = 'recommended' | 'return' | 'funding';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

export function MarketplaceHome() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('All crops');
  const [selectedDistrict, setSelectedDistrict] = useState('All locations');
  const [sort, setSort] = useState<SortOption>('recommended');

  useEffect(() => {
    let active = true;

    listListings()
      .then((data) => {
        if (active) setListings(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof ApiError ? err.message : 'Please check your connection and try again.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  function retry() {
    setError(null);
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  const crops = useMemo(
    () => ['All crops', ...new Set(listings.map((item) => item.crop))],
    [listings],
  );

  const districts = useMemo(
    () => ['All locations', ...new Set(listings.map((item) => item.district))],
    [listings],
  );

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = listings.filter((item) => {
      const matchesSearch =
        !query ||
        [item.title, item.crop, item.location, item.district].some((value) =>
          value.toLowerCase().includes(query),
        );

      const matchesCrop = selectedCrop === 'All crops' || item.crop === selectedCrop;

      const matchesDistrict =
        selectedDistrict === 'All locations' || item.district === selectedDistrict;

      return matchesSearch && matchesCrop && matchesDistrict;
    });

    if (sort === 'return') {
      result.sort((a, b) => b.expectedReturn - a.expectedReturn);
    } else if (sort === 'funding') {
      result.sort((a, b) => b.fundingGoal - a.fundingGoal);
    }

    return result;
  }, [listings, search, selectedCrop, selectedDistrict, sort]);

  return (
    <main className="min-h-screen px-5 py-8 md:px-10">
      <section className="relative overflow-hidden rounded-3xl bg-ink text-white">
        <Image
          src="/images/hero/tea-plantation.jpg"
          alt="Tea plantation hills in Sri Lanka"
          fill
          priority
          sizes="(min-width: 768px) calc(100vw - 16rem), 100vw"
          className="object-cover object-center"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/70 to-ink/30 md:bg-gradient-to-r md:from-ink/90 md:via-ink/60 md:to-transparent"
        />

        <div className="relative z-10 flex min-h-[22rem] items-end p-6 sm:p-8 md:min-h-[26rem] md:items-center md:p-12">
          <div className="max-w-xl">
            <div className="mb-5 flex items-center gap-2 text-sm text-green-200">
              <Sprout size={18} />
              <span>PlantTrust Investor Marketplace</span>
            </div>

            <h1 className="text-3xl font-bold leading-tight md:text-5xl">Find a place to begin.</h1>

            <p className="mt-5 max-w-md text-base leading-7 text-white/85">
              Explore the land. Read the evidence. Follow its progress. Discover verified plantation
              investment opportunities.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#explore-projects"
                className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-ink transition hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ArrowDown size={17} aria-hidden="true" />
                Browse projects
              </a>
            </div>
          </div>
        </div>
      </section>

      <p className="mt-2 text-right text-caption text-muted">
        Photo by{' '}
        <a
          href="https://unsplash.com/photos/lush-green-tea-plantation-on-a-misty-hillside-ZWdrM9IBBIE"
          className="underline-offset-4 hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Erik Esly
        </a>{' '}
        on Unsplash
      </p>

      <section
        id="explore-projects"
        aria-labelledby="explore-heading"
        className="mt-10 scroll-mt-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="explore-heading" className="text-2xl font-bold text-ink">
              Explore projects
            </h2>
            <p className="mt-1 text-sm text-muted">Discover plantation investment opportunities.</p>
          </div>

          <span className="rounded-full bg-tint px-4 py-2 text-sm font-bold text-brand">
            {filteredListings.length} projects
          </span>
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl border border-border bg-white p-4 md:grid-cols-[1fr_180px_180px]">
          <div className="flex items-center gap-3 rounded-xl border border-border px-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
            <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects, crops or locations..."
              className="w-full bg-transparent py-3 text-sm text-ink outline-none placeholder:text-muted"
              aria-label="Search projects"
            />
          </div>

          <select
            value={selectedCrop}
            onChange={(event) => setSelectedCrop(event.target.value)}
            className={`rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink ${focusRing}`}
            aria-label="Filter by crop"
          >
            {crops.map((crop) => (
              <option key={crop}>{crop}</option>
            ))}
          </select>

          <select
            value={selectedDistrict}
            onChange={(event) => setSelectedDistrict(event.target.value)}
            className={`rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink ${focusRing}`}
            aria-label="Filter by location"
          >
            {districts.map((district) => (
              <option key={district}>{district}</option>
            ))}
          </select>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted">
            <SlidersHorizontal size={17} aria-hidden="true" />
            <span>Sort projects</span>
          </div>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
            className={`rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-ink ${focusRing}`}
            aria-label="Sort projects"
          >
            <option value="recommended">Recommended</option>
            <option value="return">Highest expected return</option>
            <option value="funding">Largest funding goal</option>
          </select>
        </div>

        {loading && (
          <p role="status" className="mt-8 text-center text-sm text-muted">
            Loading plantation projects...
          </p>
        )}

        {error && !loading && (
          <div
            role="alert"
            className="mt-8 flex flex-col items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <p className="font-bold text-red-700">Unable to load projects.</p>
            <p className="text-sm text-red-700">{error}</p>
            <Button variant="secondary" onClick={retry} className="mt-2">
              Try again
            </Button>
          </div>
        )}

        {!loading && !error && filteredListings.length === 0 && (
          <div className="mt-8 rounded-2xl border border-border bg-white p-10 text-center">
            <Search className="mx-auto text-muted" size={30} aria-hidden="true" />
            <h3 className="mt-3 font-bold text-ink">No projects found</h3>
            <p className="mt-2 text-sm text-muted">Try changing your search or filters.</p>
          </div>
        )}

        {!loading && !error && filteredListings.length > 0 && (
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredListings.map((project) => {
              const progress = fundingProgress(project);

              return (
                <article
                  key={project.projectId}
                  className="overflow-hidden rounded-2xl border border-border bg-white transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative flex h-44 items-center justify-center bg-gradient-to-br from-tint to-brand/40">
                    {project.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.photo}
                        alt={project.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Leaf size={48} className="text-brand/60" aria-hidden="true" />
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand">
                      {statusLabel[project.status]}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <MapPin size={14} aria-hidden="true" />
                      {project.location}, {project.district}
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-ink">{project.title}</h3>

                    <span className="mt-2 inline-block rounded-lg bg-tint px-3 py-1 text-xs font-bold text-brand">
                      {project.crop}
                    </span>

                    <div className="mt-5 flex items-center justify-between text-sm">
                      <span className="text-muted">Funding progress</span>
                      <span className="font-bold text-ink">{progress.toFixed(0)}%</span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-tint">
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="mt-3 flex justify-between gap-3 text-xs text-muted">
                      <span>{formatLkr(project.fundedAmount)} raised</span>
                      <span>Goal: {formatLkr(project.fundingGoal)}</span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
                      <div>
                        <div className="flex items-center gap-1 text-xs text-muted">
                          <TrendingUp size={14} aria-hidden="true" />
                          Expected return
                        </div>
                        <p className="mt-1 font-bold text-brand">{project.expectedReturn}%</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1 text-xs text-muted">
                          <Clock size={14} aria-hidden="true" />
                          Duration
                        </div>
                        <p className="mt-1 font-bold text-ink">{project.duration} months</p>
                      </div>
                    </div>

                    <Link
                      href={`/projects/${encodeURIComponent(project.projectId)}`}
                      className={`${buttonClasses('primary')} mt-5 w-full`}
                      aria-label={`View project: ${project.title}`}
                    >
                      View project <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
