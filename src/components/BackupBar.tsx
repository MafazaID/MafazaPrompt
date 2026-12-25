import { useRef } from 'react';

interface BackupBarProps {
  count: number;
  onExport: () => void;
  onImport: (file: File) => void;
}

const buttonClass =
  'min-h-[40px] rounded-lg border border-[#1E2942] bg-[#0C1222] px-4 py-2 text-sm font-medium text-[#CBD5E1] hover:bg-[#111A2E] disabled:cursor-not-allowed disabled:text-[#64748B]';

export function BackupBar({ count, onExport, onImport }: BackupBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={buttonClass} onClick={onExport} disabled={count === 0}>
        Ekspor cadangan
      </button>
      <button type="button" className={buttonClass} onClick={() => inputRef.current?.click()}>
        Impor cadangan
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onImport(file);
          event.target.value = '';
        }}
      />
      <p className="text-xs text-[#94A3B8]">
        Prompt hanya tersimpan di browser ini. Ekspor secara berkala agar tidak hilang.
      </p>
    </div>
  );
}
