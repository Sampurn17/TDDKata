export function Button({ variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-[#0474C4] text-white hover:bg-[#0474C4]/90',
    secondary: 'bg-[#2C444C] text-[#A8C4EC] border border-[#5379AE]/30 hover:border-[#5379AE]/60',
    ghost: 'text-[#A8C4EC] hover:bg-[#2C444C]/60',
    danger: 'bg-red-500/15 text-red-300 border border-red-400/30 hover:bg-red-500/25',
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ease-out disabled:opacity-45 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
