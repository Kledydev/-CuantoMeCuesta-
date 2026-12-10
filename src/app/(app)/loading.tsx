export default function AppLoading() {
  return (
    <div aria-busy="true" aria-live="polite" className="animate-pulse space-y-5">
      <div className="h-8 w-52 rounded-lg bg-slate-200/80" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-2xl bg-white ring-1 ring-slate-200" />
        <div className="h-24 rounded-2xl bg-white ring-1 ring-slate-200" />
        <div className="h-24 rounded-2xl bg-white ring-1 ring-slate-200" />
      </div>
      <div className="space-y-3">
        <div className="h-28 rounded-2xl bg-white ring-1 ring-slate-200" />
        <div className="h-28 rounded-2xl bg-white ring-1 ring-slate-200" />
        <div className="h-28 rounded-2xl bg-white ring-1 ring-slate-200" />
      </div>
    </div>
  );
}
