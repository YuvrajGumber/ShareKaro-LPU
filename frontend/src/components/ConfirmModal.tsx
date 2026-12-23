import { Trash2, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  open,
  title = 'Delete item?',
  description = 'This action will remove it from view. You can always list it again later.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      onClick={loading ? undefined : onCancel}
      className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-slate-900 border border-white/15 p-6 text-white shadow-[0_28px_80px_rgba(0,0,0,0.7)] animate-modal-pop relative"
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition disabled:opacity-40"
          aria-label="Close"
        >
          <X size={16} />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-400/25 text-red-400 flex items-center justify-center mb-4">
          <Trash2 size={22} />
        </div>

        <h3 className="text-lg font-semibold tracking-tight text-white">{title}</h3>
        <p className="text-sm text-white/60 mt-1.5 leading-relaxed">{description}</p>

        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/10 text-sm font-medium text-white/85 transition disabled:opacity-40"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:brightness-110 text-sm font-semibold text-white shadow-lg shadow-red-500/25 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <span className="w-3.5 h-3.5 border-2 border-white/80 border-t-transparent rounded-full animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
