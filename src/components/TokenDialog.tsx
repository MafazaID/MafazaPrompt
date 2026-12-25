import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { hashToken, verifyToken } from '../lib/storage';

export type TokenDialogMode = 'setup' | 'verify' | 'change';

interface TokenDialogProps {
  open: boolean;
  mode: TokenDialogMode;
  title: string;
  description: string;
  confirmLabel: string;
  expectedHash: string | null;
  tone?: 'primary' | 'danger';
  onVerified: () => void;
  onTokenConfigured: (newHash: string) => void;
  onCancel: () => void;
  onForgot: () => void;
}

export function TokenDialog({
  open,
  mode,
  title,
  description,
  confirmLabel,
  expectedHash,
  tone = 'primary',
  onVerified,
  onTokenConfigured,
  onCancel,
  onForgot,
}: TokenDialogProps) {
  const [token, setToken] = useState('');
  const [newToken, setNewToken] = useState('');
  const [confirmToken, setConfirmToken] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const primaryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setToken('');
    setNewToken('');
    setConfirmToken('');
    setShowSecret(false);
    setError(null);
    setSubmitting(false);
    setConfirmReset(false);
    const frame = window.requestAnimationFrame(() => {
      primaryInputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);

    if (mode === 'setup') {
      const cleaned = token.trim();
      if (cleaned.length < 4) {
        setError('Token minimal 4 karakter.');
        return;
      }
      if (cleaned !== confirmToken.trim()) {
        setError('Konfirmasi token tidak cocok.');
        return;
      }
      setSubmitting(true);
      try {
        const digest = await hashToken(cleaned);
        onTokenConfigured(digest);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'verify') {
      if (!token.trim()) {
        setError('Masukkan token konfirmasi.');
        return;
      }
      if (!expectedHash) {
        setError('Token belum diatur.');
        return;
      }
      setSubmitting(true);
      try {
        const valid = await verifyToken(token, expectedHash);
        if (!valid) {
          setError('Token konfirmasi tidak sesuai. Coba lagi.');
          return;
        }
        onVerified();
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // mode === 'change'
    if (!token.trim()) {
      setError('Masukkan token saat ini.');
      return;
    }
    const nextCleaned = newToken.trim();
    if (nextCleaned.length < 4) {
      setError('Token baru minimal 4 karakter.');
      return;
    }
    if (nextCleaned !== confirmToken.trim()) {
      setError('Konfirmasi token baru tidak cocok.');
      return;
    }
    if (!expectedHash) {
      setError('Token saat ini belum diatur.');
      return;
    }
    setSubmitting(true);
    try {
      const valid = await verifyToken(token, expectedHash);
      if (!valid) {
        setError('Token saat ini tidak sesuai.');
        return;
      }
      const nextDigest = await hashToken(nextCleaned);
      onTokenConfigured(nextDigest);
    } finally {
      setSubmitting(false);
    }
  };

  const submitClasses =
    tone === 'danger'
      ? 'bg-red-600 text-white hover:bg-red-500 focus-visible:outline-red-500'
      : 'bg-[#F5C542] text-[#0A0F1C] hover:bg-[#F7D163] focus-visible:outline-[#F5C542]';

  const inputType = showSecret ? 'text' : 'password';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060D]/80 px-4 py-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="token-dialog-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#1E2942] bg-[#0C1222] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F5C542]/30 bg-[#F5C542]/10 text-[#F5C542]">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id="token-dialog-title"
              className="text-lg font-semibold tracking-tight text-[#F1F5F9]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-[#94A3B8] transition-colors hover:bg-[#1E2942]/70 hover:text-[#F1F5F9]"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">{description}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="token-primary-input"
                className="block text-sm font-medium text-[#F1F5F9]"
              >
                {mode === 'setup'
                  ? 'Token Konfirmasi Baru'
                  : mode === 'change'
                    ? 'Token Saat Ini'
                    : 'Token Konfirmasi'}
              </label>
              <button
                type="button"
                onClick={() => setShowSecret((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#94A3B8] transition-colors hover:text-[#F1F5F9]"
              >
                {showSecret ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Sembunyikan
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Tampilkan
                  </>
                )}
              </button>
            </div>
            <input
              ref={primaryInputRef}
              id="token-primary-input"
              type={inputType}
              autoComplete="off"
              value={token}
              onChange={(event) => {
                setToken(event.target.value);
                if (error) setError(null);
              }}
              placeholder={mode === 'setup' ? 'Minimal 4 karakter' : 'Masukkan token Anda'}
              className={`mt-1.5 min-h-[42px] w-full rounded-lg border bg-[#090E1C] px-3.5 py-2 font-mono text-sm text-[#F1F5F9] placeholder:font-sans placeholder:text-[#64748B] focus:border-[#F5C542]/70 focus:outline-none ${
                error ? 'border-red-500/80' : 'border-[#1E2942]'
              }`}
            />
          </div>

          {mode === 'change' && (
            <div>
              <label
                htmlFor="token-new-input"
                className="block text-sm font-medium text-[#F1F5F9]"
              >
                Token Baru
              </label>
              <input
                id="token-new-input"
                type={inputType}
                autoComplete="off"
                value={newToken}
                onChange={(event) => {
                  setNewToken(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Minimal 4 karakter"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#1E2942] bg-[#090E1C] px-3.5 py-2 font-mono text-sm text-[#F1F5F9] placeholder:font-sans placeholder:text-[#64748B] focus:border-[#F5C542]/70 focus:outline-none"
              />
            </div>
          )}

          {(mode === 'setup' || mode === 'change') && (
            <div>
              <label
                htmlFor="token-confirm-input"
                className="block text-sm font-medium text-[#F1F5F9]"
              >
                {mode === 'change' ? 'Ulangi Token Baru' : 'Ulangi Token Konfirmasi'}
              </label>
              <input
                id="token-confirm-input"
                type={inputType}
                autoComplete="off"
                value={confirmToken}
                onChange={(event) => {
                  setConfirmToken(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Ketik ulang token"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#1E2942] bg-[#090E1C] px-3.5 py-2 font-mono text-sm text-[#F1F5F9] placeholder:font-sans placeholder:text-[#64748B] focus:border-[#F5C542]/70 focus:outline-none"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-medium text-red-400">
              {error}
            </p>
          )}

          {mode !== 'setup' && (
            <button
              type="button"
              onClick={() => (confirmReset ? onForgot() : setConfirmReset(true))}
              className="text-xs font-medium text-[#94A3B8] underline hover:text-[#F1F5F9]"
            >
              {confirmReset
                ? 'Klik sekali lagi untuk membuat token baru (prompt tetap aman)'
                : 'Lupa token?'}
            </button>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[40px] rounded-lg border border-[#1E2942] bg-[#090E1C] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#334155] hover:bg-[#111A2E] hover:text-[#F1F5F9] whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 ${submitClasses}`}
            >
              {submitting ? 'Memeriksa...' : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
