export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-live="polite" aria-busy="true">
      <div className="space-y-2">
        <div className="h-7 w-40 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-72 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="h-[420px] rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-6">
          <div className="h-56 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}
