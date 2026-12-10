import { useState } from 'react';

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
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const ratio =
    typeof seatsAvailable === 'number'
      ? Math.max(0, Math.min(100, Math.round((seatsAvailable / maxSeats) * 100)))
      : null;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div
      className={`spotlight-card relative rounded-[14px] bg-white dark:bg-[#2C444C] border border-[#5379AE]/10 dark:border-[#5379AE]/20 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-lg ${className}`}
      onMouseMove={handleMouseMove}
      style={{
        '--mouse-x': `${mousePos.x}%`,
        '--mouse-y': `${mousePos.y}%`,
      }}
    >
      {image && (
        <div className="relative h-48 w-full bg-slate-100 dark:bg-[#262B40] overflow-hidden">
          <img src={image} alt={title} className="w-full h-full object-cover" />
          {onToggleWishlist && (
            <button
              type="button"
              onClick={onToggleWishlist}
              aria-label="Toggle wishlist"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 dark:bg-[#2C444C]/95 border border-[#5379AE]/10 dark:border-[#5379AE]/20 flex items-center justify-center text-sm transition-all hover:scale-110 active:scale-95"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={wishlisted ? '#0474C4' : 'none'}
                stroke={wishlisted ? '#0474C4' : 'currentColor'}
                strokeWidth="2"
                className={wishlisted ? 'text-[#0474C4]' : 'text-slate-600 dark:text-[#A8C4EC]'}
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
          )}
        </div>
      )}

      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#A8C4EC]/70">
          <span className="font-mono">{code}</span>
          <span className="rounded-[6px] bg-[#0474C4]/10 dark:bg-[#0474C4]/20 text-[#0474C4] px-2.5 py-0.5 font-medium border border-[#0474C4]/20">
            {category}
          </span>
        </div>
        <div>
          <h3 className="text-lg font-medium text-[#0F172A] dark:text-white leading-snug">{title}</h3>
          {subtitle && <p className="text-sm text-slate-600 dark:text-[#A8C4EC] mt-1">{subtitle}</p>}
          {meta && <p className="text-xs text-slate-500 dark:text-[#A8C4EC]/70 mt-1">{meta}</p>}
        </div>
        {ratio !== null && (
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs text-slate-600 dark:text-[#A8C4EC]">
              <span>Seats available</span>
              <span className={seatsAvailable > 0 && seatsAvailable < 20 ? 'text-[#0474C4] font-medium' : ''}>
                {seatsAvailable > 0 && seatsAvailable < 20 ? `Selling Fast · ${seatsAvailable}` : seatsAvailable}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-[6px] bg-slate-100 dark:bg-[#262B40] overflow-hidden">
              <div
                className="h-full bg-[#0474C4] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${ratio}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Perforated ticket edge */}
      <div className="relative flex items-center ticket-perforation text-[#5379AE]/10 dark:text-[#5379AE]/20">
        <span className="w-3 h-6 rounded-r-full bg-[#FDFBD4] dark:bg-[#262B40] border-y border-r border-[#5379AE]/10 dark:border-[#5379AE]/20 -ml-px" />
        <div className="flex-1 h-px mx-2" />
        <span className="w-3 h-6 rounded-l-full bg-[#FDFBD4] dark:bg-[#262B40] border-y border-l border-[#5379AE]/10 dark:border-[#5379AE]/20 -mr-px" />
      </div>

      <div className="px-5 py-4 flex items-center justify-between gap-3">
        <span className="text-lg font-semibold text-[#0474C4]">{price}</span>
        {action}
      </div>
    </div>
  );
}
