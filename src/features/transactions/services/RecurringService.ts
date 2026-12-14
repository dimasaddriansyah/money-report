import { deleteDoc, doc, getDocs, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import type { RecurringFormData, RecurringTransaction } from "../types/recurring";
import { userCollection } from "../../../shared/utils/firestore.helper";
import { COLLECTIONS } from "../../../shared/constants/firestore.constant";

const recurringCollection = () => userCollection(COLLECTIONS.RECURRING);
const recurringDoc = (id: string) => doc(recurringCollection(), id);

export async function getRecurringTransactions(): Promise<RecurringTransaction[]> {
  const snapshot = await getDocs(recurringCollection());

  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as RecurringTransaction[];
}

export async function createRecurringTransaction(
  id: string,
  data: RecurringFormData
): Promise<void> {
  const isTransfer = data.typeId === "TP003";
  const isIncome = data.typeId === "TP001";

  const fromAccountId = isTransfer
    ? (data.fromAccountId ?? null)
    : isIncome
    ? null
    : (data.fromAccountId ?? null);

  const toAccountId = isTransfer
    ? (data.toAccountId ?? null)
    : isIncome
    ? (data.toAccountId || data.fromAccountId || null)
    : null;

  await setDoc(recurringDoc(id), {
    typeId: data.typeId,
    categoryId: isTransfer ? "CAT022" : (data.categoryId ?? null),
    fromAccountId,
    toAccountId,
    remark: data.remark,
    amount: data.amount,
    frequency: data.frequency,
    dayOfMonth: data.dayOfMonth ?? 1,
    dayOfWeek: data.dayOfWeek ?? 1,
    isActive: data.isActive,
    lastGeneratedDate: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateRecurringTransaction(
  id: string,
  data: RecurringFormData
): Promise<void> {
  const isTransfer = data.typeId === "TP003";
  const isIncome = data.typeId === "TP001";

  const fromAccountId = isTransfer
    ? (data.fromAccountId ?? null)
    : isIncome
    ? null
    : (data.fromAccountId ?? null);

  const toAccountId = isTransfer
    ? (data.toAccountId ?? null)
    : isIncome
    ? (data.toAccountId || data.fromAccountId || null)
    : null;

  await updateDoc(recurringDoc(id), {
    typeId: data.typeId,
    categoryId: isTransfer ? "CAT022" : (data.categoryId ?? null),
    fromAccountId,
    toAccountId,
    remark: data.remark,
    amount: data.amount,
    frequency: data.frequency,
    dayOfMonth: data.dayOfMonth ?? 1,
    dayOfWeek: data.dayOfWeek ?? 1,
    isActive: data.isActive,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteRecurringTransaction(id: string): Promise<void> {
  await deleteDoc(recurringDoc(id));
}

export async function toggleRecurringActive(id: string, isActive: boolean): Promise<void> {
  await updateDoc(recurringDoc(id), {
    isActive,
    updatedAt: serverTimestamp(),
  });
}

export async function updateRecurringLastGenerated(id: string): Promise<void> {
  await updateDoc(recurringDoc(id), {
    lastGeneratedDate: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
