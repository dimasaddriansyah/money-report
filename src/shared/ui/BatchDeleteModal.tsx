import Modal from "./Modal";

type Props = {
  open: boolean;
  count: number;
  itemName?: string;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export default function BatchDeleteModal({
  open,
  count,
  itemName = "data",
  loading,
  onConfirm,
  onClose,
}: Props) {
  if (!open) return null;

  return (
    <Modal
      title={`Hapus ${count} ${itemName} Terpilih`}
      textButton={`Hapus (${count})`}
      loading={loading}
      onSubmit={onConfirm}
      onClose={onClose}
    >
      <div className="p-4 space-y-3">
        <p className="text-sm text-slate-600">
          Apakah Anda yakin ingin menghapus{" "}
          <span className="font-bold text-slate-900">
            {count} {itemName}
          </span>{" "}
          yang dipilih?
        </p>
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
          Tindakan ini permanen dan tidak dapat dibatalkan.
        </div>
      </div>
    </Modal>
  );
}
