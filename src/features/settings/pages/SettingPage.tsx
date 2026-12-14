import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "../../../shared/ui/Breadcrumb";
import SettingDesktop from "../components/SettingDesktop";
import SettingMobile from "../components/SettingMobile";
import { auth, db } from "../../../shared/config/firebase";
import { logout } from "../../auth/services/AuthService";
import { parsePeriodStartDay } from "../../transactions/utils/date.helper";
import { toast } from "sonner";

export default function SettingPage() {
  const navigate = useNavigate();
  const [periodStartDay, setPeriodStartDay] = useState<number>(25);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const snapshot = await getDoc(doc(db, "users", user.uid));
        if (snapshot.exists()) {
          const data = snapshot.data();
          const raw =
            data.period_start ??
            data.start_time ??
            data.periodStartDay ??
            data.periodStart ??
            data.startTime;

          setPeriodStartDay(parsePeriodStartDay(raw));
        }
      } catch (error) {
        console.error("Failed to load user:", error);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const handleUpdatePeriodStart = async (day: number) => {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("User not authenticated");
    }

    await updateDoc(doc(db, "users", user.uid), {
      periodStartDay: day,
      period_start: day,
      start_time: day,
      updatedAt: serverTimestamp(),
    });

    setPeriodStartDay(day);
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Berhasil Keluar", {
        description: "Sesi login Anda telah diakhiri.",
      });
      navigate("/");
    } catch (error) {
      toast.error("Gagal Logout", {
        description: error instanceof Error ? error.message : "Terjadi kesalahan.",
      });
    }
  };

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block">
        <section className="flex flex-col flex-1 px-6 py-8 gap-6 overflow-y-auto">
          <Breadcrumb
            items={[{ label: "Dashboard", path: "/dashboard" }, { label: "Settings" }]}
          />
          <SettingDesktop
            periodStartDay={periodStartDay}
            loading={loading}
            onSave={handleUpdatePeriodStart}
            onLogout={handleLogout}
          />
        </section>
      </div>

      {/* Mobile */}
      <div className="md:hidden">
        <SettingMobile
          periodStartDay={periodStartDay}
          loading={loading}
          onSave={handleUpdatePeriodStart}
          onLogout={handleLogout}
        />
      </div>
    </>
  );
}
