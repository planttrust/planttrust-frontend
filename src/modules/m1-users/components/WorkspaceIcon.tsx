/** A workspace's line icon from the HTML prototype. Decorative, so screen readers skip it. */
export function WorkspaceIcon({ path, className = '' }: { path: string; className?: string }) {
  return (
    <svg
      className={`size-5 shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}
