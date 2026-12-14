import { useState } from "react";
import { LockPasswordIcon, ShieldKeyIcon } from "hugeicons-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../../shared/config/firebase";
import { toast } from "sonner";

export default function SettingSecurityTab() {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);

  async function handleSendResetEmail() {
    if (!user?.email) {
      toast.error("Alamat email tidak ditemukan.");
      return;
    }

    try {
      setSending(true);
      await sendPasswordResetEmail(auth, user.email);
      toast.success("Tautan Terkirim!", {
        description: `Tautan pengaturan ulang kata sandi telah dikirim ke ${user.email}. Silakan cek kotak masuk atau folder spam Anda.`,
        duration: 5000,
      });
    } catch (error) {
      toast.error("Gagal Mengirim Email", {
        description: error instanceof Error ? error.message : "Terjadi kesalahan sistem.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header Info */}
      <div className="flex flex-col gap-1 pb-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">Keamanan & Kata Sandi</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Kelola proteksi akun dan pembaruan kata sandi akun Anda secara aman.
        </p>
      </div>

      {/* Reset Password Card */}
      <div className="p-5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
            <LockPasswordIcon size={20} />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold text-slate-900">Reset Kata Sandi via Email</span>
            <p className="text-xs text-slate-500 leading-relaxed max-w-md">
              Kami akan mengirimkan email konfirmasi berisi tautan aman untuk membuat kata sandi baru
              ke <strong>{user?.email || "email Anda"}</strong>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSendResetEmail}
          disabled={sending}
          className="sm:shrink-0 px-4 py-2.5 text-xs font-semibold text-white bg-black hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition cursor-pointer shadow-xs whitespace-nowrap"
        >
          {sending ? "Mengirim..." : "Kirim Email Reset"}
        </button>
      </div>

      {/* Security Info Guidelines */}
      <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 flex flex-col gap-2.5">
        <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <ShieldKeyIcon size={15} className="text-emerald-600" />
          <span>Informasi Proteksi Sesi</span>
        </span>
        <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside">
          <li>Sesi login Anda dilindungi oleh enkripsi Firebase Authentication standar industri.</li>
          <li>Sistem secara otomatis mengakhiri sesi tidak aktif setelah 1 jam demi keamanan data finansial Anda.</li>
          <li>Pastikan tidak membagikan kredensial akun kepada siapapun.</li>
        </ul>
      </div>
    </div>
  );
}
