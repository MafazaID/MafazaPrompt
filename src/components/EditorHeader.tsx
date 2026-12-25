import { ArrowLeft } from 'lucide-react';

interface EditorHeaderProps {
  hasDefault: boolean;
  isAddingNew: boolean;
  onBack: () => void;
}

export function EditorHeader({ hasDefault, isAddingNew, onBack }: EditorHeaderProps) {
  return (
            <div className="border-b border-[#1E2942] pb-6">
              <button
                type="button"
                onClick={onBack}
                title="Klik untuk kembali ke halaman utama"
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
                <span className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-[#64748B] transition-colors group-hover:text-[#CBD5E1]">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Kembali
                </span>
              </button>

              <h1
                className="mt-5 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-[32px] sm:leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {!hasDefault ? (
                  <>
                    Simpan <span className="text-[#F5C542]">prompt default</span> pertama Anda.
                  </>
                ) : isAddingNew ? (
                  <>
                    Tambahkan <span className="text-[#F5C542]">prompt baru</span> ke daftar.
                  </>
                ) : (
                  <>
                    Kelola dan edit <span className="text-[#F5C542]">prompt pilihan</span> Anda.
                  </>
                )}
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#94A3B8]">
                {!hasDefault
                  ? 'Prompt yang pertama kali Anda simpan akan otomatis dikunci sebagai acuan default dan dilindungi oleh token konfirmasi pilihan Anda.'
                  : isAddingNew
                    ? 'Tulis judul, isi prompt, dan keterangan cara pakai opsional. Prompt default sebelumnya tetap aman tersimpan di panel kanan.'
                    : 'Sesuaikan judul, isi prompt, dan keterangan cara pakai di sebelah kiri. Saat menyimpan perubahan atau menghapus, sistem akan meminta token konfirmasi Anda.'}
              </p>
            </div>
  );
}
