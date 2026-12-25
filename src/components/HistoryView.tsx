import { useMemo, useState } from 'react';
import { Search, ArrowUpRight, Trash2, Plus } from 'lucide-react';
import { BackupBar } from './BackupBar';
import { computeMetrics, formatTimestamp } from '../lib/storage';
import type { PromptHistoryItem } from '../types/prompt';

interface HistoryViewProps {
  history: PromptHistoryItem[];
  onOpenItem: (item: PromptHistoryItem) => void;
  onRequestDeleteItem: (item: PromptHistoryItem) => void;
  onGoToEditor: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

export const HISTORY_KIND_LABELS: Record<PromptHistoryItem['kind'], string> = {
  default: 'Prompt default awal',
  new: 'Prompt baru ditambahkan',
  edit: 'Perubahan disimpan',
  reset: 'Reset ke default',
  'replace-default': 'Default diperbarui',
};

export function HistoryView({
  history,
  onOpenItem,
  onRequestDeleteItem,
  onGoToEditor,
  onExport,
  onImport,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return history;
    return history.filter((item) => {
      return (
        item.title.toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query) ||
        (item.usageNote ?? '').toLowerCase().includes(query) ||
        HISTORY_KIND_LABELS[item.kind].toLowerCase().includes(query)
      );
    });
  }, [history, searchQuery]);

  const titleTrigger = (
    <button
      type="button"
      onClick={onGoToEditor}
      title="Klik untuk membuka halaman Kelola"
      className="group inline-flex items-center gap-2.5 text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5C542] whitespace-nowrap shrink-0"
    >
      <img
        src="./assets/aistudio/Mafaza_GP_590f178d.png"
        alt="Logo MafazaPrompt"
        className="h-9 w-9 shrink-0 object-contain"
        referrerPolicy="no-referrer"
      />
      <span className="text-xl font-bold tracking-tight">
        <span className="text-[#F1F5F9]">Mafaza</span>
        <span className="text-[#F5C542] transition-colors group-hover:text-[#F7D163]">
          Prompt
        </span>
      </span>
    </button>
  );

  if (history.length === 0) {
    return (
      <section className="space-y-8">
        <div className="border-b border-[#1E2942] pb-6">
          {titleTrigger}
          <h1
            className="mt-5 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-[32px] sm:leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Kelola koleksi <span className="text-[#F5C542]">prompt tersimpan</span> dengan rapi dan aman.
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#94A3B8]">
            MafazaPrompt membantu guru, pendidik, dan praktisi pendidikan menyimpan
            prompt video edukasi secara mudah, praktis, dan terstruktur.
          </p>
        </div>

        <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#23304D] bg-[#090F1E] px-6 py-16 text-center">
          <p className="font-mono text-xs tabular-nums text-[#64748B]">
            0 prompt · Penyimpanan browser
          </p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#F1F5F9]">
            Siap menampung prompt pertama
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#94A3B8]">
            Klik judul <strong className="font-semibold text-[#F1F5F9]">MafazaPrompt</strong>{' '}
            di pojok kiri atas atau tombol di bawah untuk mulai menambahkan prompt dan
            mengatur token konfirmasi.
          </p>
          <button
            type="button"
            onClick={onGoToEditor}
            className="mt-7 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#F5C542] px-5 py-2 text-sm font-semibold text-[#0A0F1C] transition-colors hover:bg-[#F7D163] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Prompt Pertama
          </button>
        </div>
        <BackupBar count={history.length} onExport={onExport} onImport={onImport} />
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-[#1E2942] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          {titleTrigger}
          <h1
            className="mt-5 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-[32px] sm:leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Koleksi <span className="text-[#F5C542]">prompt tersimpan</span> siap pakai.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
            Menampilkan{' '}
            <span className="font-mono tabular-nums text-[#F1F5F9]">
              {filteredHistory.length}
            </span>{' '}
            dari{' '}
            <span className="font-mono tabular-nums text-[#F1F5F9]">{history.length}</span>{' '}
            prompt · Klik <span className="font-medium text-[#F5C542]">Muat</span> untuk membuka isi lengkapnya.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari isi atau judul prompt..."
            aria-label="Cari prompt"
            className="min-h-[42px] w-full rounded-lg border border-[#1E2942] bg-[#090E1C] pr-3 pl-9 text-sm text-[#F1F5F9] placeholder:text-[#64748B] transition-colors focus:border-[#F5C542]/70 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#1E2942] bg-[#0C1222]">
        {filteredHistory.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#94A3B8]">
            Tidak ada prompt yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#1E2942] bg-[#090F1E] text-xs font-medium text-[#94A3B8]">
                  <th className="px-5 py-3.5">Waktu</th>
                  <th className="px-5 py-3.5">Aksi &amp; Judul</th>
                  <th className="px-5 py-3.5">Cuplikan Prompt</th>
                  <th className="px-5 py-3.5 text-right">Ukuran</th>
                  <th className="px-5 py-3.5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2942]/80">
                {filteredHistory.map((item) => {
                  const metrics = computeMetrics(item.content);
                  const preview = item.content.replace(/\s+/g, ' ').trim();
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#111A2E]"
                    >
                      <td className="px-5 py-4 align-top font-mono text-xs tabular-nums text-[#64748B] whitespace-nowrap">
                        {formatTimestamp(item.savedAt)}
                      </td>
                      <td className="px-5 py-4 align-top">
                        <div className="font-semibold text-[#F1F5F9]">
                          {item.title || 'Prompt tanpa judul'}
                        </div>
                        <div className="mt-0.5 text-xs text-[#64748B]">
                          {HISTORY_KIND_LABELS[item.kind]}
                        </div>
                      </td>
                      <td className="max-w-md px-5 py-4 align-top text-[#94A3B8]">
                        <p className="line-clamp-2 leading-relaxed">{preview}</p>
                      </td>
                      <td className="px-5 py-4 text-right align-top font-mono text-xs tabular-nums text-[#64748B] whitespace-nowrap">
                        {metrics.characters} kar · {metrics.words} kata
                      </td>
                      <td className="px-5 py-4 text-right align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenItem(item)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#F5C542]/40 bg-[#F5C542]/10 px-3 py-1.5 text-xs font-medium text-[#F5C542] transition-colors hover:bg-[#F5C542]/20 whitespace-nowrap shrink-0"
                          >
                            Muat
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDeleteItem(item)}
                            className="inline-flex min-h-[34px] items-center rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-red-500/15 hover:text-red-400"
                            aria-label={`Hapus catatan ${item.title || 'prompt'}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <BackupBar count={history.length} onExport={onExport} onImport={onImport} />
    </section>
  );
}
