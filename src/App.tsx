import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
} from 'lucide-react';
import { HISTORY_KIND_LABELS, HistoryView } from './components/HistoryView';
import { PromptDetailModal } from './components/PromptDetailModal';
import { PromptForm } from './components/PromptForm';
import { DefaultPanel } from './components/DefaultPanel';
import { EditorHeader } from './components/EditorHeader';
import { Toast } from './components/Toast';
import type { ToastState } from './components/Toast';
import { TokenDialog } from './components/TokenDialog';
import { getTokenDialogMeta } from './lib/tokenDialogMeta';
import type { PendingTokenAction } from './lib/tokenDialogMeta';
import {
  EMPTY_STORE,
  clearPromptStore,
  computeMetrics,
  copyTextToClipboard,
  createHistoryEntry,
  downloadBackup,
  mergeBackup,
  loadPromptStore,
  savePromptStore,
} from './lib/storage';
import type { ActiveTab, PromptHistoryItem, PromptSnapshot, PromptStore } from './types/prompt';

export default function App() {
  const [store, setStore] = useState<PromptStore>(() => loadPromptStore());
  const [draftTitle, setDraftTitle] = useState<string>(
    () => store.activePrompt?.title ?? ''
  );
  const [draftContent, setDraftContent] = useState<string>(
    () => store.activePrompt?.content ?? ''
  );
  const [draftUsageNote, setDraftUsageNote] = useState<string>(
    () => store.activePrompt?.usageNote ?? ''
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('history');
  const [editorFont, setEditorFont] = useState<'sans' | 'mono'>('sans');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [editorCopied, setEditorCopied] = useState(false);
  const [editorCopyPulseKey, setEditorCopyPulseKey] = useState(0);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Entri yang sedang diedit, agar "Simpan Perubahan" tidak membuat salinan
  const [editingId, setEditingId] = useState<string | null>(
    () =>
      store.history.find(
        (item) =>
          item.savedAt === store.activePrompt?.savedAt &&
          item.content === store.activePrompt?.content
      )?.id ?? null
  );

  // Detail modal state for main table "Muat"
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [detailCopyPulseKey, setDetailCopyPulseKey] = useState(0);

  // Token dialog state
  const [pendingAction, setPendingAction] = useState<PendingTokenAction>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'neutral') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const persistStore = useCallback(
    (nextStore: PromptStore): boolean => {
      setStore(nextStore);
      const ok = savePromptStore(nextStore);
      if (!ok) {
        showToast('Penyimpanan browser penuh atau diblokir.', 'error');
      }
      return ok;
    },
    [showToast]
  );

  const hasDefault = store.defaultPrompt !== null;
  const hasToken = store.tokenHash !== null;

  const selectedHistoryItem = useMemo(() => {
    if (!selectedHistoryId) return null;
    return store.history.find((item) => item.id === selectedHistoryId) ?? null;
  }, [selectedHistoryId, store.history]);

  const isModifiedFromDefault = useMemo(() => {
    if (!store.defaultPrompt) return false;
    return (
      draftContent !== store.defaultPrompt.content ||
      draftTitle !== store.defaultPrompt.title ||
      draftUsageNote !== (store.defaultPrompt.usageNote ?? '')
    );
  }, [draftContent, draftTitle, draftUsageNote, store.defaultPrompt]);

  const hasUnsavedChanges = useMemo(() => {
    const baseline =
      store.history.find((item) => item.id === editingId) ?? store.activePrompt;
    if (!baseline) {
      return (
        draftContent.trim().length > 0 ||
        draftTitle.trim().length > 0 ||
        draftUsageNote.trim().length > 0
      );
    }
    return (
      draftContent !== baseline.content ||
      draftTitle !== baseline.title ||
      draftUsageNote !== (baseline.usageNote ?? '')
    );
  }, [draftContent, draftTitle, draftUsageNote, store.activePrompt, store.history, editingId]);

  const draftMetrics = useMemo(() => computeMetrics(draftContent), [draftContent]);
  const defaultMetrics = useMemo(
    () => (store.defaultPrompt ? computeMetrics(store.defaultPrompt.content) : null),
    [store.defaultPrompt]
  );

  const statusText = useMemo(() => {
    if (!hasDefault) return 'Belum ada prompt default';
    if (isAddingNew) return 'Menulis prompt baru';
    if (isModifiedFromDefault && hasUnsavedChanges) {
      return 'Dimodifikasi (belum disimpan)';
    }
    if (isModifiedFromDefault) {
      return 'Dimodifikasi dari default';
    }
    if (hasUnsavedChanges) {
      return 'Perubahan belum disimpan';
    }
    return 'Sesuai prompt default';
  }, [hasDefault, hasUnsavedChanges, isAddingNew, isModifiedFromDefault]);

  const executeEditorSaveFirstDefault = useCallback(
    (tokenHashOverride?: string) => {
      const cleanedTitle = draftTitle.trim();
      const cleanedNote = draftUsageNote.trim();
      const now = new Date().toISOString();
      const snapshot: PromptSnapshot = {
        title: cleanedTitle,
        content: draftContent,
        usageNote: cleanedNote || undefined,
        savedAt: now,
      };
      const entry = createHistoryEntry(snapshot, 'default');
      setEditingId(entry.id);
      const nextStore: PromptStore = {
        defaultPrompt: snapshot,
        activePrompt: snapshot,
        history: [entry, ...store.history],
        tokenHash: tokenHashOverride ?? store.tokenHash,
      };
      setDraftTitle(cleanedTitle);
      setDraftUsageNote(cleanedNote);
      if (persistStore(nextStore)) {
        showToast('Prompt pertama tersimpan sebagai default dan dilindungi token.');
      }
    },
    [
      draftContent,
      draftTitle,
      draftUsageNote,
      persistStore,
      showToast,
      store.history,
      store.tokenHash,
    ]
  );

  const executeEditorSaveEdit = useCallback(
    (tokenHashOverride?: string) => {
      const cleanedTitle = draftTitle.trim();
      const cleanedNote = draftUsageNote.trim();
      const now = new Date().toISOString();
      const snapshot: PromptSnapshot = {
        title: cleanedTitle,
        content: draftContent,
        usageNote: cleanedNote || undefined,
        savedAt: now,
      };
      const created = createHistoryEntry(snapshot, 'edit');
      const entry = store.history.some((item) => item.id === editingId)
        ? { ...created, id: editingId as string }
        : created;
      setEditingId(entry.id);
      const nextStore: PromptStore = {
        ...store,
        activePrompt: snapshot,
        history: [entry, ...store.history.filter((item) => item.id !== entry.id)],
        tokenHash: tokenHashOverride ?? store.tokenHash,
      };
      setDraftTitle(cleanedTitle);
      setDraftUsageNote(cleanedNote);
      if (persistStore(nextStore)) {
        showToast('Perubahan disimpan. Prompt default tetap aman.');
      }
    },
    [draftContent, draftTitle, draftUsageNote, editingId, persistStore, showToast, store]
  );

  const executeEditorSaveNewPrompt = useCallback(
    (tokenHashOverride?: string) => {
      const cleanedTitle = draftTitle.trim();
      const cleanedNote = draftUsageNote.trim();
      const now = new Date().toISOString();
      const snapshot: PromptSnapshot = {
        title: cleanedTitle,
        content: draftContent,
        usageNote: cleanedNote || undefined,
        savedAt: now,
      };
      const entry = createHistoryEntry(snapshot, 'new');
      setEditingId(entry.id);
      const nextStore: PromptStore = {
        ...store,
        activePrompt: snapshot,
        history: [entry, ...store.history],
        tokenHash: tokenHashOverride ?? store.tokenHash,
      };
      setDraftTitle(cleanedTitle);
      setDraftUsageNote(cleanedNote);
      setIsAddingNew(false);
      if (persistStore(nextStore)) {
        showToast('Prompt baru berhasil ditambahkan. Prompt default tetap aman.');
      }
    },
    [draftContent, draftTitle, draftUsageNote, persistStore, showToast, store]
  );

  const executeEditorCopy = useCallback(async () => {
    const ok = await copyTextToClipboard(draftContent);
    if (!ok) {
      showToast('Gagal menyalin prompt. Salin manual dari kolom isi prompt.', 'error');
      return;
    }
    setEditorCopied(true);
    setEditorCopyPulseKey((prev) => prev + 1);
    showToast('Prompt berhasil disalin.');
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setEditorCopied(false), 2000);
  }, [draftContent, showToast]);

  const executeDetailCopy = useCallback(
    async (textToCopy: string) => {
      const ok = await copyTextToClipboard(textToCopy);
      if (!ok) {
        showToast('Gagal menyalin prompt. Salin manual dari form.', 'error');
        return;
      }
      setDetailCopyPulseKey((prev) => prev + 1);
      showToast('Prompt berhasil disalin.');
    },
    [showToast]
  );

  const executeDeleteHistoryItem = useCallback(
    (item: PromptHistoryItem, tokenHashOverride?: string) => {
      const ok = persistStore({
        ...store,
        history: store.history.filter((entry) => entry.id !== item.id),
        tokenHash: tokenHashOverride ?? store.tokenHash,
      });
      if (selectedHistoryId === item.id) {
        setSelectedHistoryId(null);
      }
      if (ok) showToast('Prompt berhasil dihapus.');
    },
    [persistStore, selectedHistoryId, showToast, store]
  );

  const executeWipeAll = useCallback(() => {
    clearPromptStore();
    setStore(EMPTY_STORE);
    setEditingId(null);
    setDraftTitle('');
    setDraftContent('');
    setDraftUsageNote('');
    setIsAddingNew(false);
    setValidationError(null);
    setSelectedHistoryId(null);
    setActiveTab('editor');
    showToast('Semua data dihapus. Prompt berikutnya akan menjadi default baru.');
  }, [showToast]);

  const runActionAfterToken = useCallback(
    (action: PendingTokenAction, tokenHashOverride?: string) => {
      if (!action) return;
      switch (action.type) {
        case 'save-first-default':
          executeEditorSaveFirstDefault(tokenHashOverride);
          break;
        case 'save-new-prompt':
          executeEditorSaveNewPrompt(tokenHashOverride);
          break;
        case 'save-editor-edit':
          executeEditorSaveEdit(tokenHashOverride);
          break;
        case 'wipe-all':
          executeWipeAll();
          break;
        case 'delete-history-item':
          executeDeleteHistoryItem(action.item, tokenHashOverride);
          break;
        case 'change-token':
          break;
      }
    },
    [
      executeDeleteHistoryItem,
      executeEditorSaveEdit,
      executeEditorSaveFirstDefault,
      executeEditorSaveNewPrompt,
      executeWipeAll,
    ]
  );

  const handleTokenVerified = () => {
    const action = pendingAction;
    setPendingAction(null);
    runActionAfterToken(action);
  };

  const handleTokenConfigured = (newHash: string) => {
    const action = pendingAction;
    setPendingAction(null);

    if (!action || action.type === 'change-token') {
      persistStore({
        ...store,
        tokenHash: newHash,
      });
      showToast('Token konfirmasi berhasil diperbarui.');
      return;
    }

    if (
      action.type === 'save-first-default' ||
      action.type === 'save-new-prompt' ||
      action.type === 'save-editor-edit' ||
      action.type === 'delete-history-item'
    ) {
      runActionAfterToken(action, newHash);
      return;
    }

    persistStore({
      ...store,
      tokenHash: newHash,
    });
    runActionAfterToken(action, newHash);
  };

  const handleSaveSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (draftContent.trim().length === 0) {
      setValidationError('Isi prompt tidak boleh kosong sebelum disimpan.');
      textareaRef.current?.focus();
      return;
    }
    setValidationError(null);

    if (!store.defaultPrompt) {
      setPendingAction({ type: 'save-first-default' });
      return;
    }

    if (isAddingNew) {
      setPendingAction({ type: 'save-new-prompt' });
      return;
    }

    if (!hasUnsavedChanges) {
      showToast('Tidak ada perubahan baru untuk disimpan.');
      return;
    }

    setPendingAction({ type: 'save-editor-edit' });
  };

  const handleStartNewPrompt = () => {
    setDraftTitle('');
    setDraftContent('');
    setDraftUsageNote('');
    setValidationError(null);
    setIsAddingNew(true);
    setEditingId(null);
    window.requestAnimationFrame(() => {
      titleInputRef.current?.focus();
    });
  };

  const handleEditorCopy = () => {
    if (!draftContent.trim()) {
      showToast('Belum ada isi prompt untuk disalin.', 'error');
      return;
    }
    void executeEditorCopy();
  };

  const handleOpenHistoryItem = (item: PromptHistoryItem) => {
    setSelectedHistoryId(item.id);
    setDetailCopyPulseKey(0);
  };

  const handleCloseDetailModal = () => {
    setSelectedHistoryId(null);
  };

  const handleEditFromDetail = (item: PromptHistoryItem) => {
    setEditingId(item.id);
    setDraftTitle(item.title);
    setDraftContent(item.content);
    setDraftUsageNote(item.usageNote ?? '');
    setIsAddingNew(false);
    setValidationError(null);
    setSelectedHistoryId(null);
    setActiveTab('editor');
    showToast('Prompt dimuat ke halaman Kelola.');
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleImport = async (file: File) => {
    try {
      const result = mergeBackup(store, await file.text());
      if (!persistStore(result.store)) return;
      if (!draftContent && !draftTitle && !draftUsageNote && result.store.activePrompt) {
        setDraftTitle(result.store.activePrompt.title);
        setDraftContent(result.store.activePrompt.content);
        setDraftUsageNote(result.store.activePrompt.usageNote ?? '');
      }
      showToast(`${result.added} prompt diimpor.`);
    } catch {
      showToast('File cadangan tidak valid.', 'error');
    }
  };

  const tokenDialogMeta = getTokenDialogMeta(pendingAction, hasToken);

  return (
    <div className="min-h-screen bg-[#060913] text-[#F1F5F9]">
      <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {activeTab === 'history' && (
          <HistoryView
            history={store.history}
            onOpenItem={handleOpenHistoryItem}
            onRequestDeleteItem={(item) =>
              setPendingAction({ type: 'delete-history-item', item })
            }
            onGoToEditor={() => setActiveTab('editor')}
            onExport={() => {
              downloadBackup(store).catch(() => showToast('Cadangan tidak diunduh.', 'error'));
            }}
            onImport={(file) => void handleImport(file)}
          />
        )}

        {activeTab === 'editor' && (
          <div className="space-y-8">
            <EditorHeader
              hasDefault={hasDefault}
              isAddingNew={isAddingNew}
              onBack={() => setActiveTab('history')}
            />

            {/* 2-Column Studio Split */}
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <PromptForm
                handleSaveSubmit={handleSaveSubmit}
                titleInputRef={titleInputRef}
                textareaRef={textareaRef}
                draftTitle={draftTitle}
                setDraftTitle={setDraftTitle}
                draftContent={draftContent}
                setDraftContent={setDraftContent}
                draftUsageNote={draftUsageNote}
                setDraftUsageNote={setDraftUsageNote}
                editorFont={editorFont}
                setEditorFont={setEditorFont}
                validationError={validationError}
                setValidationError={setValidationError}
                statusText={statusText}
                draftMetrics={draftMetrics}
                hasDefault={hasDefault}
                isAddingNew={isAddingNew}
                hasUnsavedChanges={hasUnsavedChanges}
                handleStartNewPrompt={handleStartNewPrompt}
                handleEditorCopy={handleEditorCopy}
                editorCopied={editorCopied}
                editorCopyPulseKey={editorCopyPulseKey}
              />

              <DefaultPanel
                store={store}
                defaultMetrics={defaultMetrics}
                draftMetrics={draftMetrics}
                hasToken={hasToken}
                onChangeToken={() => setPendingAction({ type: 'change-token' })}
                onWipeAll={() => setPendingAction({ type: 'wipe-all' })}
              />
            </div>
          </div>
        )}
      </main>

      {/* Detail Prompt Modal */}
      <PromptDetailModal
        item={selectedHistoryItem}
        kindLabel={
          selectedHistoryItem ? HISTORY_KIND_LABELS[selectedHistoryItem.kind] : ''
        }
        copyPulseKey={detailCopyPulseKey}
        onClose={handleCloseDetailModal}
        onEditInEditor={handleEditFromDetail}
        onCopy={(content) => {
          void executeDetailCopy(content);
        }}
        onRequestDelete={(item) =>
          setPendingAction({ type: 'delete-history-item', item })
        }
      />

      {/* Token Verification / Setup / Change Dialog */}
      <TokenDialog
        open={pendingAction !== null}
        mode={tokenDialogMeta.mode}
        title={tokenDialogMeta.title}
        description={tokenDialogMeta.description}
        confirmLabel={tokenDialogMeta.confirmLabel}
        expectedHash={store.tokenHash}
        tone={tokenDialogMeta.tone}
        onVerified={handleTokenVerified}
        onTokenConfigured={handleTokenConfigured}
        onCancel={() => setPendingAction(null)}
        onForgot={() => {
          persistStore({ ...store, tokenHash: null });
        }}
      />

      {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
