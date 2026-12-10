export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-[8px] bg-white dark:bg-[#262B40] border border-[#5379AE]/10 dark:border-[#5379AE]/20 px-3 py-2 text-sm text-[#0F172A] dark:text-white placeholder-slate-400 dark:placeholder-[#A8C4EC]/50 focus:outline-none focus:border-[#0474C4] focus:ring-1 focus:ring-[#0474C4]/20 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${className}`}
      {...props}
    />
  );
}
