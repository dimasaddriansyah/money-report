import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";

import { auth, db } from "../../../shared/config/firebase";

import {
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import type {
  LoginForm,
  RegisterForm,
} from "../types/auth";

const LOGIN_TIME_KEY = "loginTime";
const DEFAULT_PERIOD_START_DAY = 1;

export async function register(data: RegisterForm) {
  const credential =
    await createUserWithEmailAndPassword(
      auth,
      data.email,
      data.password
    );

  await updateProfile(
    credential.user,
    {
      displayName: data.name,
    }
  );

  await setDoc(
    doc(db, "users", credential.user.uid),
    {
      name: data.name,
      email: data.email,
      periodStartDay: DEFAULT_PERIOD_START_DAY,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  );

  return credential.user;
}

export async function login(data: LoginForm) {
  const credential =
    await signInWithEmailAndPassword(
      auth,
      data.email,
      data.password
    );

  // Simpan waktu login
  localStorage.setItem(
    LOGIN_TIME_KEY,
    Date.now().toString()
  );

  return credential.user;
}

export async function logout() {
  await signOut(auth);

  // Hapus waktu login
  localStorage.removeItem(LOGIN_TIME_KEY);
}

export function getCurrentUser() {
  return auth.currentUser;
}