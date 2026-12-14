import Modal from "../../../shared/ui/Modal";
import BudgetForm from "./BudgetForm";
import type { Account } from "../../accounts/types/account";
import type { Budget } from "../types/budget";
import type { FormData } from "../utils/budget.form.helper";

type Props = {
  open: boolean;
  budget?: Budget | null;
  accounts: Account[];
  loading: boolean;
  onSubmit: (data: FormData) => Promise<void>;
  onDeleteSuccess?: () => void;
  onClose: () => void;
};

export default function ComponentBudgetFormModal({
  open,
  budget,
  accounts,
  loading,
  onSubmit,
  onDeleteSuccess,
  onClose,
}: Props) {
  if (!open) return null;

  const isEdit = !!budget;

  return (
    <Modal
      size="lg"
      title={isEdit ? `Edit Budget - ${budget.remark}` : "Create New Budget"}
      onClose={onClose}>
      <div className="p-6">
        <BudgetForm
          defaultValues={budget ?? undefined}
          accounts={accounts}
          onSubmit={onSubmit}
          onDeleteSuccess={onDeleteSuccess}
          onCancel={onClose}
          loading={loading}
        />
      </div>
    </Modal>
  );
}
