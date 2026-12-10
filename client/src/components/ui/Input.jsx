export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-lg bg-[#262B40] border border-[#5379AE]/30 px-3 py-2 text-sm text-white placeholder-[#A8C4EC]/50 focus:outline-none focus:border-[#0474C4] transition duration-200 ease-out ${className}`}
      {...props}
    />
  );
}
