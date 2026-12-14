import Modal from "../../../shared/ui/Modal";
import CategoryForm from "./CategoryForm";
import type { Category } from "../types/category";
import type { FormData } from "../utils/category.form.helper";

type Props = {
  open: boolean;
  category?: Category | null;
  loading: boolean;
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
};

export default function ComponentCategoryFormModal({
  open,
  category,
  loading,
  onSubmit,
  onClose,
}: Props) {
  if (!open) return null;

  const isEdit = !!category;

  return (
    <Modal
      size="default"
      title={isEdit ? `Edit Category - ${category.name}` : "Create New Category"}
      onClose={onClose}>
      <div className="p-6">
        <CategoryForm
          defaultValues={category ?? undefined}
          onSubmit={onSubmit}
          onCancel={onClose}
          loading={loading}
        />
      </div>
    </Modal>
  );
}
