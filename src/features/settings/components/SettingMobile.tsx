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

type Props = {
  periodStartDay: number;
  loading: boolean;
  onSave: (day: number) => Promise<void>;
  onLogout: () => Promise<void>;
};

type TabType = "period" | "profile" | "security";

export default function SettingMobile({
  periodStartDay,
  loading,
  onSave,
  onLogout,
}: Props) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("period");
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const userInitial = (user?.displayName || user?.email || "U")[0].toUpperCase();

  const TABS = [
    { id: "period" as TabType, label: "Periode", icon: <Calendar03Icon size={16} /> },
    { id: "profile" as TabType, label: "Profil", icon: <UserIcon size={16} /> },
    { id: "security" as TabType, label: "Keamanan", icon: <LockPasswordIcon size={16} /> },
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
    <div className="flex flex-col gap-4 p-4 pb-28">
      {/* User Header Card */}
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-xs">
          {userInitial}
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-sm font-bold text-slate-900 truncate">
            {user?.displayName || "Pengguna Cashflow"}
          </span>
          <span className="text-xs text-slate-400 truncate">
            {user?.email || "-"}
          </span>
        </div>
        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          Aktif
        </span>
      </div>

      {/* Segmented Pill Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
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

      {/* Logout Action Button */}
      <button
        type="button"
        onClick={() => setShowLogoutModal(true)}
        className="flex items-center justify-center gap-2 p-3.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/60 rounded-2xl text-xs font-bold transition cursor-pointer"
      >
        <Logout02Icon size={16} />
        <span>Keluar dari Akun</span>
      </button>

      {/* Logout Modal */}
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
              Anda perlu memasukkan kredensial login Anda kembali.
            </span>
          </div>
        </Modal>
      )}
    </div>
  );
}
