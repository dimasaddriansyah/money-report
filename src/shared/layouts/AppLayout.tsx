import { BalanceProvider } from "../context/BalanceContext";
import DesktopShell from "./DesktopShell";
import MobileShell from "./MobileShell";
import { useRecurringAutoSync } from "../../features/transactions/hooks/useRecurringAutoSync";

export default function AppLayout({ children }: any) {
  useRecurringAutoSync();

  return (
    <BalanceProvider>
      {/* DESKTOP */}
      <div className="hidden md:block">
        <DesktopShell>{children}</DesktopShell>
      </div>

      {/* MOBILE */}
      <div className="md:hidden">
        <MobileShell>{children}</MobileShell>
      </div>
    </BalanceProvider>
  );
}
