export function Badge({ variant = 'default', className = '', children }) {
  const variants = {
    default: 'bg-[#06457F] text-[#A8C4EC] border border-[#5379AE]/10',
    success: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/20',
    muted: 'bg-[#262B40] text-[#A8C4EC]/70 border border-[#5379AE]/10',
  };

  return (
    <span
      className={`inline-flex items-center rounded-[6px] px-2.5 py-1 text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
