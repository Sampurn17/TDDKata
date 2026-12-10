export function Dialog({ open, onClose, title, children }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#262B40]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter w-full max-w-md rounded-[14px] bg-white dark:bg-[#2C444C] border border-[#5379AE]/10 dark:border-[#5379AE]/20 p-6 space-y-4 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-[#0F172A] dark:text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-500 dark:text-[#A8C4EC] hover:text-[#0F172A] dark:hover:text-white transition-colors duration-150"
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
