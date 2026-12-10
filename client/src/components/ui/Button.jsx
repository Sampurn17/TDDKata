export function Button({ variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-[#0474C4] text-white hover:bg-[#0474C4]/90',
    secondary: 'bg-[#2C444C] text-[#A8C4EC] border border-[#5379AE]/10 hover:border-[#5379AE]/30',
    ghost: 'text-[#A8C4EC] hover:bg-[#2C444C]/60',
    danger: 'bg-red-500/15 text-red-300 border border-red-400/20 hover:bg-red-500/25',
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-[8px] px-4 py-2 text-sm font-medium transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
