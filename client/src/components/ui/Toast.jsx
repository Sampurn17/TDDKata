import { useEffect } from 'react';

export function Toast({ message, onDismiss }) {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(onDismiss, 4000);
      return () => clearTimeout(timer);
    }
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div 
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-[8px] bg-[var(--color-navy-dark)] px-4 py-3 text-sm text-white shadow-lg animate-roll-up"
      role="status"
      aria-live="polite"
    >
      <span>{message}</span>
      <button type="button" onClick={onDismiss} className="text-xs text-slate-300 underline">
        Dismiss
      </button>
    </div>
  );
}
