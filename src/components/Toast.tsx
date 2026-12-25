import { X } from 'lucide-react';

export interface ToastState {
  message: string;
  tone: 'neutral' | 'error';
}

export function Toast({ toast, onClose }: { toast: ToastState; onClose: () => void }) {
  return (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-3 rounded-lg border px-4 py-3 text-sm shadow-xl sm:right-6 sm:bottom-6 ${
            toast.tone === 'error'
              ? 'border-red-500/40 bg-[#1F1218] text-red-200'
              : 'border-[#1E2942] bg-[#0C1222] text-[#F1F5F9]'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-0.5 text-[#94A3B8] transition-colors hover:text-[#F1F5F9]"
            aria-label="Tutup pemberitahuan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
  );
}
