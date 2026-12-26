/** Temporary card for a page that isn't built yet. Each module owner replaces it with the real screen. */
export function ModulePlaceholder({ title }: { title: string }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-16">
      <h1 className="text-title">{title}</h1>
      <p className="text-muted">This page is coming soon.</p>
    </main>
  );
}
