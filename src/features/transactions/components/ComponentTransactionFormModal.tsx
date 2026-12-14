import Modal from "../../../shared/ui/Modal";
import TransactionForm from "./dekstop/TransactionForm";
import type { Transaction } from "../types/transaction";
import type { Account } from "../../accounts/types/account";
import type { Category } from "../../categories/types/category";
import type { FormData } from "../utils/transaction.form.helper";

type Props = {
  open: boolean;
  transaction?: Partial<Transaction> | Transaction | null;
  accounts: Account[];
  categories: Category[];
  loading: boolean;
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
};

export default function ComponentTransactionFormModal({
  open,
  transaction,
  accounts,
  categories,
  loading,
  onSubmit,
  onClose,
}: Props) {
  if (!open) return null;

  const isEdit = !!transaction?.id;

  return (
    <Modal
      size="lg"
      title={
        isEdit
          ? `Edit Transaksi - ${transaction?.remark || "Detail"}`
          : transaction?.typeId === "TP003"
          ? "Transfer Saldo"
          : "Tambah Transaksi"
      }
      onClose={onClose}>
      <div className="p-6">
        <TransactionForm
          key={transaction?.id ?? transaction?.typeId ?? "create"}
          defaultValues={transaction ?? undefined}
          accounts={accounts}
          categories={categories}
          onSubmit={onSubmit}
          onCancel={onClose}
          loading={loading}
        />
      </div>
    </Modal>
  );
}
