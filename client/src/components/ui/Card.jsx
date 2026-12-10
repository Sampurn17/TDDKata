export function Card({ className = '', children }) {
  return (
    <div
      className={`rounded-xl bg-[#2C444C] border border-[#5379AE]/20 p-5 transition duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  );
}
