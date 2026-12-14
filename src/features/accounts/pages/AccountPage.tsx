import { useState } from "react";
import AccountDesktop from "../components/AccountDesktop";
import AccountLayout from "../components/AccountLayout";
import AccountMobile from "../components/AccountMobile";
import ComponentAccountFormModal from "../components/ComponentAccountFormModal";
import { useAccounts } from "../hooks/useAccounts";
import { useAccountActions } from "../hooks/useAccountActions";
import type { Account } from "../types/account";
import type { FormData } from "../utils/account.form.helper";
import { toast } from "sonner";

export default function AccountPage() {
  const { accounts, loading, refetch } = useAccounts();
  const { createAccount, updateAccount, loading: actionLoading } = useAccountActions(refetch);
  const [modal, setModal] = useState<
    | { type: "create" }
    | { type: "edit"; data: Account }
    | null
  >(null);

  async function handleFormSubmit(formData: FormData) {
    try {
      if (modal?.type === "edit") {
        const result = await updateAccount(formData);
        toast.success("Updated", { description: result.message });
      } else {
        const result = await createAccount(formData);
        toast.success("Success", { description: result.message });
      }
      setModal(null);
    } catch (error: unknown) {
      let message = "Failed to save account";
      if (error instanceof Error) message = error.message;
      toast.error("Failed to save account", {
        description: message,
        duration: 2000,
      });
    }
  }

  return (
    <>
      <div className="hidden md:block">
        <AccountLayout
          title="List of Account"
          breadcrumb={[{ label: "Dashboard", path: "/dashboard" }, { label: "Accounts" }]}
          button={{ label: "Create Account", onClick: () => setModal({ type: "create" }) }}>
          <AccountDesktop
            loading={loading}
            accounts={accounts}
            refetch={refetch}
            onEdit={(acc) => setModal({ type: "edit", data: acc })} />
        </AccountLayout>
      </div>

      <div className="md:hidden">
        <AccountMobile
          loading={loading}
          accounts={accounts}
          refetch={refetch}
          onCreate={() => setModal({ type: "create" })}
          onEdit={(acc) => setModal({ type: "edit", data: acc })} />
      </div>

      <ComponentAccountFormModal
        open={modal !== null}
        account={modal?.type === "edit" ? modal.data : null}
        loading={actionLoading}
        onSubmit={handleFormSubmit}
        onClose={() => setModal(null)}
      />
    </>
  );
}