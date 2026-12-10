export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-[8px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-[#0F172A] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#4F46E5] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${className}`}
      {...props}
    />
  );
}
