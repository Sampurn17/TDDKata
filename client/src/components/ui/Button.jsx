export function Button({ variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-[#F97316] text-white hover:bg-[#EA580C]',
    brand: 'bg-[#4F46E5] text-white hover:bg-[#4338CA]',
    secondary: 'bg-white dark:bg-slate-800 text-[#0F172A] dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700',
    ghost: 'text-[#0F172A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800',
    danger: 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 hover:bg-red-100',
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-[8px] px-4 py-2 text-sm font-medium transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
