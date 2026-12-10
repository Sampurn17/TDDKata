export function Skeleton({ className = '' }) {
  return (
    <div className={`rounded-[14px] bg-white border border-slate-200 p-5 space-y-3 ${className}`}>
      <div className="h-3 w-24 rounded-[6px] bg-slate-200" />
      <div className="h-5 w-2/3 rounded-[6px] bg-slate-200" />
      <div className="h-3 w-1/2 rounded-[6px] bg-slate-100" />
    </div>
  );
}
