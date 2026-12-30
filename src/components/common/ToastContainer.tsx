import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../../types/store';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#065F46]" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-[#991B1B]" />
          ) : toast.tone === 'warning' ? (
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-[#9A6B16]" />
          ) : (
            <Info className="h-4.5 w-4.5 shrink-0 text-[#064E3B]" />
          );

        return (
          <div
            key={toast.id}
            className="animate-fade-slide pointer-events-auto flex items-start gap-3 rounded-lg border border-[#E4DCCB] bg-white px-4 py-3 shadow-lg"
          >
            <div className="mt-0.5">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#17261F]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#52635B]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-[#52635B] transition-colors hover:bg-[#F2ECE0] hover:text-[#17261F]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
