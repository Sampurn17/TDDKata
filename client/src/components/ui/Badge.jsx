export function Badge({ variant = 'default', className = '', children }) {
  const variants = {
    default: 'bg-[#0474C4]/10 dark:bg-[#0474C4]/20 text-[#0474C4] border border-[#0474C4]/20 dark:border-[#0474C4]/30',
    accent: 'bg-[#A8C4EC]/10 dark:bg-[#A8C4EC]/20 text-[#0474C4] dark:text-[#A8C4EC] border border-[#A8C4EC]/20 dark:border-[#A8C4EC]/30',
    success: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800',
    muted: 'bg-slate-100 dark:bg-[#2C444C] text-slate-600 dark:text-[#A8C4EC] border border-[#5379AE]/10 dark:border-[#5379AE]/20',
  };

  return (
    <span
      className={`inline-flex items-center rounded-[6px] px-2.5 py-1 text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
