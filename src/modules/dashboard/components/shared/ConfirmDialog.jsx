import { TriangleAlert } from 'lucide-react';

// Themed confirmation dialog for destructive actions (e.g. delete).
export const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  pendingLabel = 'Deleting...',
  isPending = false,
  error,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2a1a10]/40 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#ece4da] bg-white shadow-2xl">
        <div className="flex items-start gap-3 px-6 pt-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <TriangleAlert className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-bold text-[#2a1a10]">{title}</h3>
            <div className="mt-1 text-sm text-[#6b5d52]">{message}</div>
          </div>
        </div>

        {error && (
          <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
        )}

        <div className="mt-6 flex justify-end gap-2 border-t border-[#f1ebe3] bg-[#fbf8f4] px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="rounded-md border border-[#e2d6c8] bg-white px-4 py-2 text-sm font-semibold text-[#3b2213] transition-colors hover:bg-[#f6f0e9] disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50 cursor-pointer"
          >
            {isPending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
