export function Card({ className = '', children }) {
  return (
    <div
      className={`rounded-[14px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${className}`}
    >
      {children}
    </div>
  );
}
