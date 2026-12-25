import { useEffect, useMemo, useState, useRef } from 'react';
import { Check, Copy, Pencil, Trash2, X } from 'lucide-react';
import { computeMetrics, formatTimestamp } from '../lib/storage';
import type { PromptHistoryItem } from '../types/prompt';

interface PromptDetailModalProps {
  item: PromptHistoryItem | null;
  kindLabel: string;
  copyPulseKey: number;
  onClose: () => void;
  onEditInEditor: (item: PromptHistoryItem) => void;
  onCopy: (content: string) => void;
  onRequestDelete: (item: PromptHistoryItem) => void;
}

export function PromptDetailModal({
  item,
  kindLabel,
  copyPulseKey,
  onClose,
  onEditInEditor,
  onCopy,
  onRequestDelete,
}: PromptDetailModalProps) {
  const [showCopied, setShowCopied] = useState(false);
  const copyResetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (copyPulseKey === 0) return;
    setShowCopied(true);
    if (copyResetTimerRef.current) {
      window.clearTimeout(copyResetTimerRef.current);
    }
    copyResetTimerRef.current = window.setTimeout(() => {
      setShowCopied(false);
    }, 2200);
  }, [copyPulseKey]);

  useEffect(() => {
    return () => {
      if (copyResetTimerRef.current) {
        window.clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  const metrics = useMemo(
    () => (item ? computeMetrics(item.content) : { characters: 0, words: 0, lines: 0 }),
    [item]
  );

  if (!item) return null;

  const usageNote = item.usageNote?.trim() ?? '';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#03060D]/75 px-4 py-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#1E2942] bg-[#0C1222] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#1E2942] px-6 py-4">
          <div className="min-w-0">
            <h2
              id="detail-modal-title"
              className="text-lg font-semibold tracking-tight text-[#F1F5F9]"
            >
              Detail Prompt
            </h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
              <span>{kindLabel}</span>
              <span aria-hidden="true" className="text-[#475569]">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {formatTimestamp(item.savedAt)}
              </span>
              <span aria-hidden="true" className="text-[#475569]">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {metrics.characters} karakter · {metrics.words} kata
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#94A3B8] transition-colors hover:bg-[#1E2942]/70 hover:text-[#F1F5F9]"
            aria-label="Tutup detail prompt"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body (single scroll surface) */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div>
            <div className="text-sm font-medium text-[#F1F5F9]">Judul Prompt</div>
            <div className="mt-2 rounded-lg border border-[#1E2942] bg-[#090E1C] px-3.5 py-2.5 text-sm font-medium text-[#F1F5F9]">
              {item.title || 'Prompt tanpa judul'}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-[#F1F5F9]">Isi Lengkap Prompt</div>
            <div className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-[#1E2942] bg-[#090E1C] px-4 py-3 text-[15px] leading-relaxed text-[#E2E8F0]">
              {item.content}
            </div>
          </div>

          {usageNote.length > 0 && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-[#F1F5F9]">
                  Keterangan Cara Pakai
                </span>
                <span className="text-xs text-[#64748B]">Tidak dapat disalin</span>
              </div>
              <div
                onCopy={(event) => event.preventDefault()}
                onCut={(event) => event.preventDefault()}
                onDragStart={(event) => event.preventDefault()}
                onContextMenu={(event) => event.preventDefault()}
                className="mt-2 select-none whitespace-pre-wrap break-words rounded-lg border border-dashed border-[#23304D] bg-[#080D1A] px-4 py-3 text-sm leading-relaxed text-[#94A3B8]"
              >
                {usageNote}
              </div>
            </div>
          )}

          <p className="text-xs text-[#64748B]">
            Tombol <span className="font-medium text-[#CBD5E1]">Salin Prompt</span> hanya
            menyalin isi prompt di atas. Untuk menyimpan perubahan atau menghapus, token
            konfirmasi akan diminta.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 flex-col gap-3 border-t border-[#1E2942] bg-[#090F1E] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onEditInEditor(item)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#F5C542] px-4 py-2 text-sm font-semibold text-[#0A0F1C] transition-colors hover:bg-[#F7D163] whitespace-nowrap shrink-0"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit Prompt
            </button>

            <button
              key={`copy-${copyPulseKey}`}
              type="button"
              onClick={() => onCopy(item.content)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
                showCopied
                  ? 'animate-copy-pop border-[#F5C542] bg-[#F5C542]/12 text-[#F5C542]'
                  : 'border-[#1E2942] bg-[#0C1222] text-[#E2E8F0] hover:border-[#334155] hover:bg-[#111A2E]'
              }`}
            >
              {showCopied ? (
                <Check className="h-4 w-4 animate-copy-check" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              {showCopied ? 'Berhasil Disalin!' : 'Salin Prompt'}
            </button>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onRequestDelete(item)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/15 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Hapus
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-[#1E2942] bg-[#0C1222] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#334155] hover:bg-[#111A2E] hover:text-[#F1F5F9] whitespace-nowrap shrink-0"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
