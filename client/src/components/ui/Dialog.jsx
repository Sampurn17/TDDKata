export function Dialog({ open, onClose, title, children }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#262B40]/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#2C444C] border border-[#5379AE]/30 p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-[#A8C4EC] hover:text-white transition"
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
