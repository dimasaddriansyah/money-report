import { Delete02Icon, NoteEditIcon } from "hugeicons-react";
import SwipeableItem from "../../../shared/ui/SwipeableItem";
import type { Category } from "../types/category";
import { getCategoriesImg } from "../../../shared/utils/style.helper";
import { formatDateTime } from "../../../shared/utils/format.helper";

type Props = {
  row: Category;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function ComponentAccountItem({
  row,
  isOpen,
  onOpen,
  onClose,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="relative overflow-hidden border-b border-slate-50 touch-pan-y">
      <div className="absolute inset-y-0 right-0 flex">
        <div onClick={onEdit} className="w-16 flex items-center justify-center bg-amber-500 text-white cursor-pointer">
          <NoteEditIcon size={22} />
        </div>
        <div onClick={onDelete} className="w-16 flex items-center justify-center bg-red-500 text-white cursor-pointer">
          <Delete02Icon size={22} />
        </div>
      </div>
      <SwipeableItem isOpen={isOpen} onOpen={onOpen} onClose={onClose}>
        <div className="p-4 flex justify-between items-center bg-white hover:bg-slate-50 transition cursor-pointer">
          <div className="flex items-center gap-6">
            <img src={getCategoriesImg(row.name)} className="w-8 h-8 object-contain" />
            <div className="flex flex-col">
              <span className="text-xs text-slate-600">Account Name</span>
              <span className="text-sm text-black font-medium">{row.name}</span>
            </div>
          </div>
          <div className="flex flex-col text-right">
            <span className="text-xs text-slate-600">Updated At</span>
            <span className="text-sm text-black">{formatDateTime(row.updatedAt ?? row.createdAt)}</span>
          </div>
        </div>
      </SwipeableItem>
    </div>
  );
}