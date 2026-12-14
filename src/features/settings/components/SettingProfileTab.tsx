import { useEffect, useState } from "react";
import { UserIcon, CheckmarkCircle01Icon, NoteEditIcon } from "hugeicons-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { updateProfile } from "firebase/auth";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../../../shared/config/firebase";
import { toast } from "sonner";

export default function SettingProfileTab() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.displayName || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.displayName && !name) {
      setName(user.displayName);
    }
  }, [user?.displayName, name]);

  const hasChanges = name.trim() !== (user?.displayName || "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Nama tidak boleh kosong");
      return;
    }
    if (!user) return;

    try {
      setSaving(true);
      await updateProfile(user, { displayName: name.trim() });
      await updateDoc(doc(db, "users", user.uid), {
        name: name.trim(),
        updatedAt: serverTimestamp(),
      });
      await refreshUser();
      toast.success("Profil Berhasil Diperbarui", {
        description: "Nama profil Anda telah disimpan.",
      });
    } catch (error) {
      toast.error("Gagal Memperbarui Profil", {
        description: error instanceof Error ? error.message : "Terjadi kesalahan.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Header Info */}
      <div className="flex flex-col gap-1 pb-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">Informasi Profil Akun</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Kelola nama tampilan dan informasi identitas yang terdaftar pada sistem Cashflow.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {/* Full Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-700">Nama Tampilan</label>
          <div className="relative flex items-center">
            <UserIcon size={18} className="absolute left-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama lengkap Anda"
              className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black transition"
            />
          </div>
          <span className="text-[11px] text-slate-400">
            Nama ini akan muncul pada dashboard ucapan selamat datang dan ringkasan akun.
          </span>
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Alamat Email</label>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <CheckmarkCircle01Icon size={12} />
              <span>Terverifikasi</span>
            </span>
          </div>
          <input
            type="email"
            value={user?.email || ""}
            disabled
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed select-none"
          />
          <span className="text-[11px] text-slate-400">
            Email login utama terikat dengan akun Firebase Authentication.
          </span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setName(user?.displayName || "")}
          disabled={!hasChanges || saving}
          className="px-5 py-2.5 text-xs font-medium text-slate-500 hover:text-slate-800 disabled:opacity-40 rounded-xl transition cursor-pointer"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={!hasChanges || saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
        >
          {saving ? (
            <span className="inline-block w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            <NoteEditIcon size={15} />
          )}
          <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
        </button>
      </div>
    </form>
  );
}
