import { CreditCardIcon } from "hugeicons-react";
import { useEffect, useState } from "react";
import type { Account } from "../types/account";
import type { FormData } from "../utils/account.form.helper";
import TextField from "../../../shared/ui/TextField";
import { getAccountsImg } from "../../../shared/utils/style.helper";

type Props = {
  defaultValues?: Account;
  onSubmit: (data: FormData) => void;
  onCancel?: () => void;
  loading?: boolean;
};

export default function AccountForm({ defaultValues, onSubmit, onCancel, loading }: Props) {
  const isEdit = !!defaultValues;
  const [name, setName] = useState(defaultValues?.name || "");

  const [errors, setErrors] = useState({
    name: ""
  });

  useEffect(() => {
    setName(defaultValues?.name || "");
    setErrors({ name: "" });
  }, [defaultValues]);

  function validate() {
    const newErrors = {
      name: ""
    }

    if (!name.trim()) {
      newErrors.name = "Account name is required"
    }

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    onSubmit({
      id: defaultValues?.id,
      name: name.trim(),
    });
  }

  function handleReset() {
    setName(defaultValues?.name || "");
    setErrors({ name: "" });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        label="Account Name"
        type="text"
        leftIcon={<CreditCardIcon size={20} className={errors.name ? "text-red-400" : "text-slate-400"} />}
        value={name}
        placeholder="Input account name"
        error={errors.name}
        onChange={(e) => {
          setName(e.target.value);
          setErrors((prev) => ({
            ...prev,
            name: "",
          }));
        }} />

      {name.trim() && (
        <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-xl">
          <img
            src={getAccountsImg(name.trim())}
            alt={name.trim()}
            className="w-8 h-8 object-contain" />
          <div className="flex flex-col">
            <span className="text-xs text-slate-400">Icon Preview</span>
            <span className="text-sm font-medium text-slate-800">{name.trim()}</span>
          </div>
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row-reverse mt-2 gap-2">
        <button
          type="submit"
          disabled={loading}
          className={`px-5 py-2.5 text-sm font-semibold text-white rounded-xl cursor-pointer transition
            ${loading ? "bg-slate-400 cursor-not-allowed" : "bg-black hover:bg-black/90"}`}>
          {loading ? "Saving..." : isEdit ? "Update Account" : "Create Account"}
        </button>
        <button
          type="button"
          onClick={onCancel ?? handleReset}
          className="px-5 py-2.5 text-sm text-slate-400 hover:text-slate-600 rounded-xl cursor-pointer transition">
          {onCancel ? "Cancel" : "Reset"}
        </button>
      </div>
    </form>
  )
}

