import { KeyRound, Lock, Trash2 } from 'lucide-react';
import { computeMetrics, formatDelta, formatTimestamp } from '../lib/storage';
import type { PromptStore, TextMetrics } from '../types/prompt';

interface DefaultPanelProps {
  store: PromptStore;
  defaultMetrics: ReturnType<typeof computeMetrics> | null;
  draftMetrics: TextMetrics;
  hasToken: boolean;
  onChangeToken: () => void;
  onWipeAll: () => void;
}

export function DefaultPanel({ store, defaultMetrics, draftMetrics, hasToken, onChangeToken, onWipeAll }: DefaultPanelProps) {
  return (
              <aside className="flex flex-col rounded-2xl border border-dashed border-[#23304D] bg-[#090F1E] p-6 lg:col-span-6">
                {store.defaultPrompt && defaultMetrics ? (
                  <div className="flex h-full flex-col">
                    <div className="flex items-start justify-between gap-3 border-b border-[#1E2942] pb-4">
                      <div>
                        <h2 className="text-base font-semibold text-[#F1F5F9]">
                          Prompt Default
                        </h2>
                        <p className="mt-1 font-mono text-xs tabular-nums text-[#64748B]">
                          Disimpan {formatTimestamp(store.defaultPrompt.savedAt)}
                        </p>
                      </div>
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />
                    </div>

                    <div className="mt-5 flex-1 space-y-4">
                      <div>
                        {store.defaultPrompt.title && (
                          <div className="text-sm font-semibold text-[#F1F5F9]">
                            {store.defaultPrompt.title}
                          </div>
                        )}
                        <div className="mt-2.5 max-h-[300px] overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-[#1E2942] bg-[#060913]/60 px-4 py-3 text-sm leading-relaxed text-[#CBD5E1]">
                          {store.defaultPrompt.content}
                        </div>
                      </div>

                      {store.defaultPrompt.usageNote &&
                        store.defaultPrompt.usageNote.trim().length > 0 && (
                          <div>
                            <div className="text-xs font-medium text-[#94A3B8]">
                              Keterangan Cara Pakai Default
                            </div>
                            <div
                              onCopy={(event) => event.preventDefault()}
                              onCut={(event) => event.preventDefault()}
                              onContextMenu={(event) => event.preventDefault()}
                              className="mt-1.5 select-none whitespace-pre-wrap break-words rounded-lg border border-dashed border-[#23304D] bg-[#060913]/40 px-4 py-2.5 text-xs leading-relaxed text-[#94A3B8]"
                            >
                              {store.defaultPrompt.usageNote}
                            </div>
                          </div>
                        )}
                    </div>

                    <div className="mt-5 space-y-2 border-t border-[#1E2942] pt-4 text-xs text-[#94A3B8]">
                      <div className="flex items-center justify-between gap-2">
                        <span>Selisih karakter</span>
                        <span className="font-mono tabular-nums text-[#F1F5F9]">
                          {formatDelta(draftMetrics.characters, defaultMetrics.characters, 'kar')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>Selisih kata</span>
                        <span className="font-mono tabular-nums text-[#F1F5F9]">
                          {formatDelta(draftMetrics.words, defaultMetrics.words, 'kata')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>Ukuran default</span>
                        <span className="font-mono tabular-nums text-[#F1F5F9]">
                          {defaultMetrics.characters} kar · {defaultMetrics.words} kata
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>Proteksi token</span>
                        <span className="font-medium text-[#F5C542]">
                          {hasToken ? 'Aktif' : 'Belum diatur'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-2 border-t border-[#1E2942] pt-4 sm:flex-row">
                      <button
                        type="button"
                        onClick={onChangeToken}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#1E2942] bg-[#0C1222] px-3 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#334155] hover:bg-[#111A2E] hover:text-[#F1F5F9] whitespace-nowrap shrink-0"
                      >
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        {hasToken ? 'Ubah token konfirmasi' : 'Atur token konfirmasi'}
                      </button>
                      <button
                        type="button"
                        onClick={onWipeAll}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-transparent px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/15 whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Hapus &amp; mulai ulang
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="flex min-h-[380px] flex-1 flex-col items-center justify-center px-4 py-12 text-center">
                    <p className="font-mono text-xs tabular-nums text-[#64748B]">
                      Belum tersimpan · Lokal browser
                    </p>
                    <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#F1F5F9]">
                      Siap menyimpan prompt default
                    </h2>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#94A3B8]">
                      Atur judul, isi prompt, dan keterangan cara pakai di sebelah kiri,
                      lalu klik{' '}
                      <strong className="font-semibold text-[#F1F5F9]">
                        Simpan sebagai Default
                      </strong>{' '}
                      untuk mengunci acuan pertama dan membuat token konfirmasi.
                    </p>
                  </div>
                )}
              </aside>
  );
}
