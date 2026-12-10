export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-[8px] bg-white border border-slate-200 px-3 py-2 text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#4F46E5] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${className}`}
      {...props}
    />
  );
}
