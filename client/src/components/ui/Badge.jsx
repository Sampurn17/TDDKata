export function Badge({ variant = 'default', className = '', children }) {
  const variants = {
    default: 'bg-[#4F46E5]/10 text-[#4F46E5] border border-[#4F46E5]/20',
    accent: 'bg-[#F97316]/10 text-[#EA580C] border border-[#F97316]/20',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    muted: 'bg-slate-100 text-slate-600 border border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-[6px] px-2.5 py-1 text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
