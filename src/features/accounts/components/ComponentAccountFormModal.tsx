import Modal from "../../../shared/ui/Modal";
import AccountForm from "./AccountForm";
import type { Account } from "../types/account";
import type { FormData } from "../utils/account.form.helper";

type Props = {
  open: boolean;
  account?: Account | null;
  loading: boolean;
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
};

export default function ComponentAccountFormModal({
  open,
  account,
  loading,
  onSubmit,
  onClose,
}: Props) {
  if (!open) return null;

  const isEdit = !!account;

  return (
    <Modal
      size="default"
      title={isEdit ? `Edit Account - ${account.name}` : "Create New Account"}
      onClose={onClose}>
      <div className="p-6">
        <AccountForm
          defaultValues={account ?? undefined}
          onSubmit={onSubmit}
          onCancel={onClose}
          loading={loading}
        />
      </div>
    </Modal>
  );
}
