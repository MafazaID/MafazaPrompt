import type { Dispatch, FormEvent, RefObject, SetStateAction } from 'react';
import { Check, Copy, Plus, Save } from 'lucide-react';
import type { TextMetrics } from '../types/prompt';

interface PromptFormProps {
  handleSaveSubmit: (event: FormEvent<HTMLFormElement>) => void;
  titleInputRef: RefObject<HTMLInputElement | null>;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  draftTitle: string;
  setDraftTitle: Dispatch<SetStateAction<string>>;
  draftContent: string;
  setDraftContent: Dispatch<SetStateAction<string>>;
  draftUsageNote: string;
  setDraftUsageNote: Dispatch<SetStateAction<string>>;
  editorFont: 'sans' | 'mono';
  setEditorFont: Dispatch<SetStateAction<'sans' | 'mono'>>;
  validationError: string | null;
  setValidationError: Dispatch<SetStateAction<string | null>>;
  statusText: string;
  draftMetrics: TextMetrics;
  hasDefault: boolean;
  isAddingNew: boolean;
  hasUnsavedChanges: boolean;
  handleStartNewPrompt: () => void;
  handleEditorCopy: () => void;
  editorCopied: boolean;
  editorCopyPulseKey: number;
}

export function PromptForm({ handleSaveSubmit, titleInputRef, textareaRef, draftTitle, setDraftTitle, draftContent, setDraftContent, draftUsageNote, setDraftUsageNote, editorFont, setEditorFont, validationError, setValidationError, statusText, draftMetrics, hasDefault, isAddingNew, hasUnsavedChanges, handleStartNewPrompt, handleEditorCopy, editorCopied, editorCopyPulseKey }: PromptFormProps) {
  return (
              <form
                onSubmit={handleSaveSubmit}
                className="flex flex-col space-y-6 lg:col-span-6"
                noValidate
              >
                {/* Section 1: Title */}
                <div className="border-b border-[#1E2942] pb-6">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="prompt-title"
                      className="text-sm font-semibold text-[#F1F5F9]"
                    >
                      1. Judul Prompt
                    </label>
                    <span className="text-xs text-[#64748B]">Opsional</span>
                  </div>
                  <input
                    ref={titleInputRef}
                    id="prompt-title"
                    type="text"
                    value={draftTitle}
                    onChange={(event) => setDraftTitle(event.target.value)}
                    placeholder="Judul prompt (mis. Instruksi Ringkasan Laporan)"
                    className="mt-3 min-h-[44px] w-full rounded-lg border border-[#1E2942] bg-[#090E1C] px-4 py-2.5 text-sm text-[#F1F5F9] placeholder:text-[#64748B] transition-colors focus:border-[#F5C542]/70 focus:outline-none"
                  />
                </div>

                {/* Section 2: Content */}
                <div className="border-b border-[#1E2942] pb-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label
                      htmlFor="prompt-content"
                      className="text-sm font-semibold text-[#F1F5F9]"
                    >
                      2. Isi Prompt
                    </label>

                    <div
                      role="group"
                      aria-label="Gaya huruf editor"
                      className="inline-flex items-center gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => setEditorFont('sans')}
                        className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          editorFont === 'sans'
                            ? 'bg-[#F5C542] text-[#0A0F1C] font-semibold'
                            : 'border border-[#1E2942] bg-[#090E1C] text-[#94A3B8] hover:text-[#F1F5F9]'
                        }`}
                      >
                        Normal
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorFont('mono')}
                        className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          editorFont === 'mono'
                            ? 'bg-[#F5C542] text-[#0A0F1C] font-semibold'
                            : 'border border-[#1E2942] bg-[#090E1C] text-[#94A3B8] hover:text-[#F1F5F9]'
                        }`}
                      >
                        Monospace
                      </button>
                    </div>
                  </div>

                  <textarea
                    ref={textareaRef}
                    id="prompt-content"
                    value={draftContent}
                    onChange={(event) => {
                      setDraftContent(event.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    rows={12}
                    placeholder="Tuliskan atau tempel isi prompt lengkap Anda di sini..."
                    aria-invalid={validationError ? 'true' : 'false'}
                    aria-describedby={validationError ? 'prompt-error' : undefined}
                    className={`mt-3 min-h-[260px] w-full resize-y rounded-lg border bg-[#090E1C] px-4 py-3 text-[15px] leading-relaxed text-[#F1F5F9] placeholder:text-[#64748B] transition-colors focus:border-[#F5C542]/70 focus:outline-none ${
                      validationError ? 'border-red-500/80' : 'border-[#1E2942]'
                    } ${editorFont === 'mono' ? 'font-mono text-[13.5px]' : 'font-sans'}`}
                  />
                  {validationError && (
                    <p id="prompt-error" role="alert" className="mt-2 text-xs font-medium text-red-400">
                      {validationError}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-medium text-[#CBD5E1]">{statusText}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {draftMetrics.words} kata
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {draftMetrics.characters} karakter
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {draftMetrics.lines} baris
                    </span>
                  </div>
                </div>

                {/* Section 3: Usage Note (separate from prompt, never copied) */}
                <div className="border-b border-[#1E2942] pb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="prompt-usage-note"
                      className="text-sm font-semibold text-[#F1F5F9]"
                    >
                      3. Keterangan Cara Pakai Prompt
                    </label>
                    <span className="text-xs text-[#64748B]">
                      Opsional · Tidak ikut disalin
                    </span>
                  </div>
                  <textarea
                    id="prompt-usage-note"
                    value={draftUsageNote}
                    onChange={(event) => setDraftUsageNote(event.target.value)}
                    rows={4}
                    placeholder="Jelaskan cara pakai prompt di atas (misalnya: ganti teks dalam tanda kurung dengan topik materi). Keterangan ini tidak masuk ke isi prompt."
                    className="mt-3 min-h-[110px] w-full resize-y rounded-lg border border-dashed border-[#23304D] bg-[#080D1A] px-4 py-3 text-sm leading-relaxed text-[#CBD5E1] placeholder:text-[#64748B] transition-colors focus:border-[#F5C542]/70 focus:outline-none"
                  />
                </div>

                {/* Primary Actions */}
                <div className="space-y-3">
                  <button
                    type="submit"
                    disabled={hasDefault && !isAddingNew && !hasUnsavedChanges}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#F5C542] px-5 py-2.5 text-sm font-semibold text-[#0A0F1C] transition-colors hover:bg-[#F7D163] disabled:cursor-not-allowed disabled:bg-[#1E2942] disabled:text-[#64748B] whitespace-nowrap shrink-0"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    {!hasDefault
                      ? 'Simpan sebagai Default'
                      : isAddingNew
                        ? 'Simpan Prompt Baru'
                        : 'Simpan Perubahan'}
                  </button>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    {hasDefault && (
                      <button
                        type="button"
                        onClick={handleStartNewPrompt}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#1E2942] bg-[#0C1222] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#334155] hover:bg-[#111A2E] hover:text-[#F1F5F9] whitespace-nowrap shrink-0"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tambah
                      </button>
                    )}

                    <button
                      key={`editor-copy-${editorCopyPulseKey}`}
                      type="button"
                      onClick={handleEditorCopy}
                      disabled={!draftContent.trim()}
                      className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:border-[#1E2942] disabled:bg-[#090E1C] disabled:text-[#64748B] whitespace-nowrap shrink-0 ${
                        editorCopied
                          ? 'animate-copy-pop border-[#F5C542] bg-[#F5C542]/12 text-[#F5C542]'
                          : 'border-[#1E2942] bg-[#0C1222] text-[#CBD5E1] hover:border-[#334155] hover:bg-[#111A2E] hover:text-[#F1F5F9]'
                      }`}
                    >
                      {editorCopied ? (
                        <Check className="h-4 w-4 animate-copy-check" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                      {editorCopied ? 'Berhasil Disalin!' : 'Salin Prompt'}
                    </button>
                  </div>
                </div>
              </form>
  );
}
