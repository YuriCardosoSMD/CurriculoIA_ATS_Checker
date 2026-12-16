export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse" aria-live="polite" aria-busy="true">
      <div className="h-44 rounded-3xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-6 md:grid-cols-3">
        <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}
