import { useState } from "react";
import {
  Calendar03Icon,
  LockPasswordIcon,
  Logout02Icon,
  UserIcon,
} from "hugeicons-react";
import { useAuth } from "../../auth/hooks/useAuth";
import SettingPeriodTab from "./SettingPeriodTab";
import SettingProfileTab from "./SettingProfileTab";
import SettingSecurityTab from "./SettingSecurityTab";
import Modal from "../../../shared/ui/Modal";

type SettingDesktopProps = {
  periodStartDay: number;
  loading: boolean;
  onSave: (day: number) => Promise<void>;
  onLogout: () => Promise<void>;
};

type TabType = "period" | "profile" | "security";

export default function SettingDesktop({
  periodStartDay,
  loading,
  onSave,
  onLogout,
}: SettingDesktopProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("period");
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const userInitial = (user?.displayName || user?.email || "U")[0].toUpperCase();

  const MENU_ITEMS = [
    {
      id: "period" as TabType,
      label: "Periode Keuangan",
      desc: "Cut-off & siklus anggaran",
      icon: <Calendar03Icon size={18} />,
    },
    {
      id: "profile" as TabType,
      label: "Profil Akun",
      desc: "Data diri & nama tampilan",
      icon: <UserIcon size={18} />,
    },
    {
      id: "security" as TabType,
      label: "Keamanan Sandi",
      desc: "Reset kata sandi akun",
      icon: <LockPasswordIcon size={18} />,
    },
  ];

  async function handleConfirmLogout() {
    try {
      setLogoutLoading(true);
      await onLogout();
    } finally {
      setLogoutLoading(false);
      setShowLogoutModal(false);
    }
  }

  return (
    <>
      <div className="grid grid-cols-12 gap-6 items-start">
        {/* Left Column (Navigation & Profile Card) */}
        <div className="col-span-12 lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
          {/* User Mini Card */}
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-xs">
                {userInitial}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold text-slate-900 truncate">
                  {user?.displayName || "Pengguna Cashflow"}
                </span>
                <span className="text-xs text-slate-400 truncate">
                  {user?.email || "-"}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Status Akun</span>
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                Aktif
              </span>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-2 shadow-xs flex flex-col gap-1">
            {MENU_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all text-left cursor-pointer ${
                    isActive
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive ? "bg-white/10 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span
                      className={`text-xs font-bold leading-tight ${
                        isActive ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span
                      className={`text-[11px] truncate ${
                        isActive ? "text-slate-300" : "text-slate-400"
                      }`}
                    >
                      {item.desc}
                    </span>
                  </div>
                </button>
              );
            })}

            <div className="my-1 border-t border-slate-100" />

            {/* Logout button */}
            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              className="flex items-center gap-3 p-3 rounded-xl text-rose-600 hover:bg-rose-50 transition-all text-left cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Logout02Icon size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-red-600">Keluar Akun</span>
                <span className="text-[11px] text-slate-400">Akhiri sesi ini</span>
              </div>
            </button>
          </div>
        </div>

        {/* Right Column (Content Area) */}
        <div className="col-span-12 lg:col-span-8 xl:col-span-9">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
            {activeTab === "period" && (
              <SettingPeriodTab
                periodStartDay={periodStartDay}
                loading={loading}
                onSave={onSave}
              />
            )}
            {activeTab === "profile" && <SettingProfileTab />}
            {activeTab === "security" && <SettingSecurityTab />}
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <Modal
          title="Konfirmasi Keluar Akun"
          textButton="Keluar"
          loading={logoutLoading}
          onSubmit={handleConfirmLogout}
          onClose={() => setShowLogoutModal(false)}
        >
          <div className="p-5 flex flex-col gap-2">
            <p className="text-sm text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin keluar dari akun <strong className="text-slate-900">{user?.email}</strong>?
            </p>
            <span className="text-xs text-slate-400">
              Anda perlu memasukkan kredensial login Anda kembali untuk mengakses data finansial.
            </span>
          </div>
        </Modal>
      )}
    </>
  );
}
