export function Button({ variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-[#0474C4] text-white hover:bg-[#0474C4]/90 shadow-sm',
    brand: 'bg-[#0474C4] text-white hover:bg-[#0474C4]/90 shadow-sm',
    secondary: 'bg-white dark:bg-[#2C444C] text-[#0F172A] dark:text-[#A8C4EC] border border-[#5379AE]/10 dark:border-[#5379AE]/20 hover:bg-[#EBFDD4] dark:hover:bg-[#2C444C]/80',
    ghost: 'text-[#0F172A] dark:text-[#A8C4EC] hover:bg-[#EBFDD4] dark:hover:bg-[#2C444C]/50',
    danger: 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 hover:bg-red-100',
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-[8px] px-4 py-2 text-sm font-medium transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
