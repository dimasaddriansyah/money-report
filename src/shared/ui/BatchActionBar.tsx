import { Delete02Icon } from "hugeicons-react";

type Props = {
  selectedCount: number;
  onClear: () => void;
  onDelete: () => void;
};

export default function BatchActionBar({ selectedCount, onClear, onDelete }: Props) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex items-center justify-between p-2.5 px-4 bg-slate-900 text-white rounded-xl shadow-md transition-all animate-in fade-in duration-200">
      <div className="flex items-center gap-2.5">
        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-white/20">
          {selectedCount} dipilih
        </span>
        <span className="text-xs text-slate-300 hidden sm:inline">
          Data terpilih dapat dihapus secara bersamaan.
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onClear}
          className="px-3 py-1.5 text-xs text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
        >
          <Delete02Icon size={14} />
          <span>Hapus ({selectedCount})</span>
        </button>
      </div>
    </div>
  );
}
