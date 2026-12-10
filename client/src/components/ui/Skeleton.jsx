export function Skeleton({ className = '' }) {
  return (
    <div className={`rounded-[14px] bg-[#2C444C]/60 border border-[#5379AE]/10 p-5 space-y-3 ${className}`}>
      <div className="h-3 w-24 rounded-[6px] bg-[#5379AE]/20" />
      <div className="h-5 w-2/3 rounded-[6px] bg-[#5379AE]/20" />
      <div className="h-3 w-1/2 rounded-[6px] bg-[#5379AE]/15" />
    </div>
  );
}
