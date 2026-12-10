export function TicketStub({
  code,
  category,
  title,
  subtitle,
  meta,
  price,
  seatsAvailable,
  maxSeats = 100,
  action,
  className = '',
}) {
  const ratio =
    typeof seatsAvailable === 'number'
      ? Math.max(0, Math.min(100, Math.round((seatsAvailable / maxSeats) * 100)))
      : null;

  return (
    <div
      className={`relative rounded-[14px] bg-[#2C444C] border border-[#5379AE]/10 transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${className}`}
    >
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs text-[#A8C4EC]">
          <span>{code}</span>
          <span>{category}</span>
        </div>
        <div>
          <h3 className="text-lg font-medium text-white leading-snug">{title}</h3>
          {subtitle && <p className="text-sm text-[#A8C4EC]/90 mt-1">{subtitle}</p>}
          {meta && <p className="text-xs text-[#A8C4EC]/75 mt-1">{meta}</p>}
        </div>
        {ratio !== null && (
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs text-[#A8C4EC]">
              <span>Seats available</span>
              <span>{seatsAvailable}</span>
            </div>
            <div className="h-1.5 w-full rounded-[6px] bg-[#262B40] overflow-hidden">
              <div
                className="h-full bg-[#0474C4] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${ratio}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="relative flex items-center">
        <span className="w-3 h-6 rounded-r-full bg-[#262B40] border-y border-r border-[#5379AE]/10 -ml-px" />
        <div className="flex-1 border-t border-dashed border-[#5379AE]/20 mx-2" />
        <span className="w-3 h-6 rounded-l-full bg-[#262B40] border-y border-l border-[#5379AE]/10 -mr-px" />
      </div>

      <div className="px-5 py-4 flex items-center justify-between gap-3">
        <span className="text-base font-medium text-white">{price}</span>
        {action}
      </div>
    </div>
  );
}
