export function Toast({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-[8px] bg-[#06457F] border border-[#5379AE]/20 px-4 py-3 text-sm text-[#A8C4EC]">
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="text-xs text-white underline hover:opacity-80"
      >
        Dismiss
      </button>
    </div>
  );
}
