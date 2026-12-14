import { useEffect, useMemo, useState } from "react";
import {
  Calendar03Icon,
  CheckmarkCircle01Icon,
  Clock01Icon,
  SparklesIcon,
} from "hugeicons-react";
import { getPeriod, formatPeriod } from "../../transactions/utils/date.helper";
import { toast } from "sonner";

type Props = {
  periodStartDay: number;
  loading: boolean;
  onSave: (day: number) => Promise<void>;
};

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const PRESETS = [
  { day: 1, label: "Tgl 1", title: "Awal Bulan", desc: "1 s/d akhir bulan kalender" },
  { day: 25, label: "Tgl 25", title: "Gajian Tgl 25", desc: "25 s/d 24 bulan berikutnya" },
  { day: 20, label: "Tgl 20", title: "Gajian Tgl 20", desc: "20 s/d 19 bulan berikutnya" },
  { day: 15, label: "Tgl 15", title: "Tengah Bulan", desc: "15 s/d 14 bulan berikutnya" },
];

export default function SettingPeriodTab({ periodStartDay, loading, onSave }: Props) {
  const [selectedDay, setSelectedDay] = useState(periodStartDay);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSelectedDay(periodStartDay);
  }, [periodStartDay]);

  const hasChanges = selectedDay !== periodStartDay;

  // Live simulation of period ranges based on selectedDay
  const now = useMemo(() => new Date(), []);
  const currentPeriod = useMemo(() => getPeriod(now, selectedDay), [now, selectedDay]);
  const nextPeriod = useMemo(() => {
    const nextDate = new Date(currentPeriod.end.getTime() + 2 * 24 * 60 * 60 * 1000);
    return getPeriod(nextDate, selectedDay);
  }, [currentPeriod.end, selectedDay]);

  const currentLabel = formatPeriod(currentPeriod.start, currentPeriod.end).label;
  const nextLabel = formatPeriod(nextPeriod.start, nextPeriod.end).label;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      await onSave(selectedDay);
      toast.success("Berhasil Disimpan", {
        description: `Siklus periode diubah menjadi tanggal ${selectedDay} setiap bulannya.`,
      });
    } catch (error) {
      toast.error("Gagal Menyimpan", {
        description: error instanceof Error ? error.message : "Terjadi kesalahan sistem.",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setSelectedDay(periodStartDay);
  }

  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-black rounded-full animate-spin" />
        <span className="text-xs">Memuat pengaturan...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Header Info */}
      <div className="flex flex-col gap-1 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-slate-900">Siklus Periode Keuangan</h2>
          {hasChanges && (
            <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Ada perubahan belum disimpan
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Pilih tanggal awal pencatatan (cut-off) siklus keuangan Anda. Pengaturan ini akan otomatis
          sinkron dengan rentang waktu pada <strong>Dashboard</strong>, <strong>Budgets</strong>, dan <strong>Transactions</strong>.
        </p>
      </div>

      {/* Preset Quick Picks */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <SparklesIcon size={14} className="text-amber-500" />
          <span>Rekomendasi Pilihan Cepat</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PRESETS.map((p) => {
            const isSelected = selectedDay === p.day;
            return (
              <button
                key={p.day}
                type="button"
                onClick={() => setSelectedDay(p.day)}
                className={`flex flex-col text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-black text-white border-black shadow-xs ring-2 ring-black/10"
                    : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className={`text-xs font-bold ${isSelected ? "text-white" : "text-slate-900"}`}>
                    {p.title}
                  </span>
                  {isSelected && <CheckmarkCircle01Icon size={14} className="text-emerald-400" />}
                </div>
                <span className={`text-[11px] ${isSelected ? "text-slate-300" : "text-slate-400"}`}>
                  {p.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Day Grid Selector (1-31) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Calendar03Icon size={14} className="text-slate-400" />
            <span>Pilih Tanggal Mulai Periode (1 s/d 31)</span>
          </label>
          <span className="text-xs font-medium text-slate-500">
            Terpilih: <strong className="text-black font-semibold">Tanggal {selectedDay}</strong>
          </span>
        </div>

        <div className="p-3.5 bg-slate-50/70 rounded-2xl border border-slate-200/80">
          <div className="grid grid-cols-7 sm:grid-cols-11 md:grid-cols-7 lg:grid-cols-11 gap-1.5">
            {DAYS.map((day) => {
              const isSelected = selectedDay === day;
              const isSaved = periodStartDay === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`relative flex items-center justify-center h-10 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-black text-white shadow-xs scale-105 z-10"
                      : "bg-white hover:bg-slate-100/90 text-slate-700 border border-slate-200"
                  }`}
                >
                  <span>{day}</span>
                  {isSaved && !isSelected && (
                    <span className="absolute bottom-1 w-1 h-1 rounded-full bg-slate-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Simulation & Preview Box */}
      <div className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/50 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Clock01Icon size={15} className="text-slate-500" />
          <span>Simulasi Rentang Siklus Finansial</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-white border border-slate-200/70 rounded-xl flex flex-col gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Periode Saat Ini (Aktif)
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {currentLabel}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium">
              ● Sedang berjalan sekarang
            </span>
          </div>

          <div className="p-3 bg-white border border-slate-200/70 rounded-xl flex flex-col gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Periode Berikutnya
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {nextLabel}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              Siklus bulan selanjutnya
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={handleReset}
          disabled={!hasChanges || saving}
          className="w-full sm:w-auto px-5 py-2.5 text-xs font-medium text-slate-500 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition cursor-pointer"
        >
          Reset Perubahan
        </button>

        <button
          type="submit"
          disabled={!hasChanges || saving}
          className={`w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-white rounded-xl transition cursor-pointer shadow-xs ${
            !hasChanges || saving
              ? "bg-slate-300 cursor-not-allowed text-slate-500"
              : "bg-black hover:bg-slate-800"
          }`}
        >
          {saving ? "Menyimpan..." : "Simpan Pengaturan Periode"}
        </button>
      </div>
    </form>
  );
}
