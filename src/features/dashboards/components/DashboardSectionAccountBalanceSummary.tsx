import { useBalance } from "../../../shared/context/BalanceContext";
import { formatBalance, formatCurrency } from "../../../shared/utils/format.helper";
import type { Account } from "../../accounts/types/account";
import { getAccountsImg } from "../../../shared/utils/style.helper";

type AccountWithBalance = Account & {
  balance: number;
};

type Props = {
  accounts: AccountWithBalance[];
};

export default function DashboardSectionAccountBalanceSummary({
  accounts,
}: Props) {
  const { hideBalance } = useBalance();

  const rowClass = accounts.length > 4 ? "grid-rows-2" : "grid-rows-1";

  return (
    <div className="min-w-0 overflow-x-auto no-scrollbar -mx-4 px-4">
      <div className={`grid ${rowClass} grid-flow-col auto-cols-[170px] gap-2.5 w-max`}>
        {accounts.map((row) => (
          <div
            key={row.id}
            className="flex flex-col justify-between p-3.5 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200/80 shadow-2xs transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 p-1.5">
                <img
                  src={getAccountsImg(row.name)}
                  alt={row.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xs font-medium text-slate-500 truncate">
                {row.name}
              </span>
            </div>

            <div className="mt-2.5 pt-2 border-t border-slate-100/80">
              <span className="text-xs font-bold text-slate-900 tabular-nums block truncate">
                {formatBalance(formatCurrency(row.balance), hideBalance)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
