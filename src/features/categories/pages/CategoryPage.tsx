import { useState } from "react";
import CategoryDesktop from "../components/CategoryDesktop";
import CategoryLayout from "../components/CategoryLayout";
import CategoryMobile from "../components/CategoryMobile";
import ComponentCategoryFormModal from "../components/ComponentCategoryFormModal";
import { useCategories } from "../hooks/useCategories";
import { useCategoryActions } from "../hooks/useCategoryActions";
import type { Category } from "../types/category";
import type { FormData } from "../utils/category.form.helper";
import { toast } from "sonner";

export default function CategoryPage() {
  const { categories, loading, refetch } = useCategories();
  const { createCategory, updateCategory, loading: actionLoading } = useCategoryActions(refetch);
  const [modal, setModal] = useState<
    | { type: "create" }
    | { type: "edit"; data: Category }
    | null
  >(null);

  async function handleFormSubmit(formData: FormData) {
    try {
      if (modal?.type === "edit") {
        const result = await updateCategory(formData);
        toast.success("Updated", { description: result.message });
      } else {
        const result = await createCategory(formData);
        toast.success("Success", { description: result.message });
      }
      setModal(null);
    } catch (error: unknown) {
      let message = "Failed to save category";
      if (error instanceof Error) message = error.message;
      toast.error("Failed to save category", {
        description: message,
        duration: 2000,
      });
    }
  }

  return (
    <>
      <div className="hidden md:block">
        <CategoryLayout
          title="List of Category"
          breadcrumb={[{ label: "Dashboard", path: "/dashboard" }, { label: "Categories" }]}
          button={{ label: "Create Category", onClick: () => setModal({ type: "create" }) }}>
          <CategoryDesktop
            loading={loading}
            categories={categories}
            refetch={refetch}
            onEdit={(cat) => setModal({ type: "edit", data: cat })} />
        </CategoryLayout>
      </div>

      <div className="md:hidden">
        <CategoryMobile
          loading={loading}
          categories={categories}
          refetch={refetch}
          onCreate={() => setModal({ type: "create" })}
          onEdit={(cat) => setModal({ type: "edit", data: cat })} />
      </div>

      <ComponentCategoryFormModal
        open={modal !== null}
        category={modal?.type === "edit" ? modal.data : null}
        loading={actionLoading}
        onSubmit={handleFormSubmit}
        onClose={() => setModal(null)}
      />
    </>
  );
}