import Modal from "../../../shared/ui/Modal";
import RecurringForm from "./dekstop/RecurringForm";
import type { RecurringFormData, RecurringTransaction } from "../types/recurring";
import type { Account } from "../../accounts/types/account";
import type { Category } from "../../categories/types/category";

type Props = {
  open: boolean;
  recurring?: Partial<RecurringTransaction> | RecurringTransaction | null;
  accounts: Account[];
  categories: Category[];
  loading: boolean;
  onSubmit: (data: RecurringFormData) => Promise<void>;
  onClose: () => void;
};

export default function ComponentRecurringFormModal({
  open,
  recurring,
  accounts,
  categories,
  loading,
  onSubmit,
  onClose,
}: Props) {
  if (!open) return null;

  const isEdit = !!recurring?.id;

  return (
    <Modal
      size="lg"
      title={isEdit ? `Edit Transaksi Berulang - ${recurring?.remark || ""}` : "Buat Transaksi Berulang"}
      onClose={onClose}
    >
      <div className="p-6">
        <RecurringForm
          key={recurring?.id ?? "create"}
          defaultValues={recurring ?? undefined}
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
