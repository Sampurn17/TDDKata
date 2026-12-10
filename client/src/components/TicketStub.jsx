export function TicketStub({
  code,
  category,
  title,
  subtitle,
  meta,
  image,
  price,
  seatsAvailable,
  maxSeats = 100,
  wishlisted,
  onToggleWishlist,
  action,
  className = '',
}) {
  const ratio =
    typeof seatsAvailable === 'number'
      ? Math.max(0, Math.min(100, Math.round((seatsAvailable / maxSeats) * 100)))
      : null;

  return (
    <div
      className={`relative rounded-[14px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${className}`}
    >
      {image && (
        <div className="relative h-40 w-full bg-slate-100">
          <img src={image} alt={title} className="w-full h-full object-cover" />
          {onToggleWishlist && (
            <button
              type="button"
              onClick={onToggleWishlist}
              aria-label="Toggle wishlist"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center text-sm transition hover:scale-105"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={wishlisted ? '#F97316' : 'none'}
                stroke={wishlisted ? '#F97316' : '#0F172A'}
                strokeWidth="2"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
          )}
        </div>
      )}

      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>{code}</span>
          <span className="rounded-[6px] bg-[#4F46E5]/10 text-[#4F46E5] px-2 py-0.5 font-medium">
            {category}
          </span>
        </div>
        <div>
          <h3 className="text-lg font-medium text-[#0F172A] dark:text-white leading-snug">{title}</h3>
          {subtitle && <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{subtitle}</p>}
          {meta && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{meta}</p>}
        </div>
        {ratio !== null && (
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Seats available</span>
              <span className={seatsAvailable > 0 && seatsAvailable < 20 ? 'text-[#F97316] font-medium' : ''}>
                {seatsAvailable > 0 && seatsAvailable < 20 ? `Selling Fast · ${seatsAvailable}` : seatsAvailable}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-[6px] bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#4F46E5] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${ratio}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="relative flex items-center">
        <span className="w-3 h-6 rounded-r-full bg-[#F8FAFC] dark:bg-[#0F172A] border-y border-r border-slate-200 dark:border-slate-700 -ml-px" />
        <div className="flex-1 border-t border-dashed border-slate-200 dark:border-slate-700 mx-2" />
        <span className="w-3 h-6 rounded-l-full bg-[#F8FAFC] dark:bg-[#0F172A] border-y border-l border-slate-200 dark:border-slate-700 -mr-px" />
      </div>

      <div className="px-5 py-4 flex items-center justify-between gap-3">
        <span className="text-base font-semibold text-[#F97316]">{price}</span>
        {action}
      </div>
    </div>
  );
}
