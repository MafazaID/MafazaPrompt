import type { TokenDialogMode } from '../components/TokenDialog';
import type { PromptHistoryItem } from '../types/prompt';

export type PendingTokenAction =
  | null
  | { type: 'save-first-default' }
  | { type: 'save-new-prompt' }
  | { type: 'save-editor-edit' }
  | { type: 'wipe-all' }
  | { type: 'delete-history-item'; item: PromptHistoryItem }
  | { type: 'change-token' };

export function getTokenDialogMeta(
  action: PendingTokenAction,
  hasToken: boolean
): { mode: TokenDialogMode; title: string; description: string; confirmLabel: string; tone: 'primary' | 'danger' } {
  if (!action) {
    return {
      mode: 'verify',
      title: 'Konfirmasi Token',
      description: 'Masukkan token konfirmasi untuk melanjutkan.',
      confirmLabel: 'Konfirmasi',
      tone: 'primary',
    };
  }

  if (action.type === 'change-token') {
    return {
      mode: hasToken ? 'change' : 'setup',
      title: hasToken ? 'Ubah Token Konfirmasi' : 'Buat Token Konfirmasi',
      description: hasToken
        ? 'Masukkan token saat ini lalu tentukan token baru untuk melindungi pengeditan dan penghapusan prompt.'
        : 'Tentukan token konfirmasi yang akan dipakai setiap kali Anda menyimpan perubahan atau menghapus prompt.',
      confirmLabel: 'Simpan Token',
      tone: 'primary',
    };
  }

  if (!hasToken) {
    return {
      mode: 'setup',
      title: 'Buat Token Konfirmasi',
      description:
        'Atur token konfirmasi sekali saja. Token ini akan selalu diminta saat menyimpan perubahan atau menghapus prompt.',
      confirmLabel: 'Simpan Token & Lanjutkan',
      tone: 'primary',
    };
  }

  switch (action.type) {
    case 'save-new-prompt':
      return {
        mode: 'verify',
        title: 'Konfirmasi Tambah Prompt',
        description:
          'Masukkan token konfirmasi Anda untuk menambahkan prompt baru ke halaman utama.',
        confirmLabel: 'Simpan Prompt Baru',
        tone: 'primary',
      };
    case 'save-editor-edit':
      return {
        mode: 'verify',
        title: 'Konfirmasi Simpan Perubahan',
        description:
          'Masukkan token konfirmasi Anda untuk menyimpan perubahan prompt.',
        confirmLabel: 'Simpan Perubahan',
        tone: 'primary',
      };
    case 'delete-history-item':
      return {
        mode: 'verify',
        title: 'Konfirmasi Hapus Prompt',
        description: `Masukkan token konfirmasi untuk menghapus "${action.item.title || 'Prompt tanpa judul'}".`,
        confirmLabel: 'Hapus Prompt',
        tone: 'danger',
      };
    case 'wipe-all':
      return {
        mode: 'verify',
        title: 'Konfirmasi Hapus Semua Data',
        description:
          'Masukkan token konfirmasi untuk menghapus prompt default, versi aktif, seluruh prompt tersimpan, dan token lokal di browser ini.',
        confirmLabel: 'Hapus Semua',
        tone: 'danger',
      };
    case 'save-first-default':
      return {
        mode: 'verify',
        title: 'Konfirmasi Simpan Prompt Default',
        description:
          'Masukkan token konfirmasi Anda untuk menyimpan prompt pertama sebagai default.',
        confirmLabel: 'Simpan sebagai Default',
        tone: 'primary',
      };
  }
}

