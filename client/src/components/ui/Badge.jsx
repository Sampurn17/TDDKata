export function Badge({ variant = 'default', className = '', children }) {
  const variants = {
    default: 'bg-[#4F46E5]/10 dark:bg-[#4F46E5]/20 text-[#4F46E5] border border-[#4F46E5]/20 dark:border-[#4F46E5]/30',
    accent: 'bg-[#F97316]/10 dark:bg-[#F97316]/20 text-[#EA580C] dark:text-[#F97316] border border-[#F97316]/20 dark:border-[#F97316]/30',
    success: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800',
    muted: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center rounded-[6px] px-2.5 py-1 text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
