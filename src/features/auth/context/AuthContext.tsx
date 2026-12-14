import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";
import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { auth, db } from "../../../shared/config/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { parsePeriodStartDay } from "../../transactions/utils/date.helper";

export type AuthContextType = {
  user: User | null;
  loading: boolean;
  periodStartDay: number;
  refreshUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  periodStartDay: 25,
  refreshUser: async () => {},
});

type Props = {
  children: ReactNode;
};

const SESSION_TIMEOUT = 60 * 60 * 1000; // 1 jam
const LOGIN_TIME_KEY = "loginTime";

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [periodStartDay, setPeriodStartDay] = useState<number>(25);

  const refreshUser = useCallback(async () => {
    if (auth.currentUser) {
      try {
        await auth.currentUser.reload();
        const curr = auth.currentUser;
        const updated = Object.assign(
          Object.create(Object.getPrototypeOf(curr)),
          curr
        );
        setUser(updated);
      } catch (err) {
        console.warn("Failed to reload user:", err);
      }
    }
  }, []);

  // Cek status login Firebase dan load data user realtime
  useEffect(() => {
    let unsubscribeSnapshot: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);

      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (firebaseUser) {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        unsubscribeSnapshot = onSnapshot(
          userDocRef,
          (snap) => {
            if (snap.exists()) {
              const data = snap.data();
              const raw =
                data.period_start ??
                data.start_time ??
                data.periodStartDay ??
                data.periodStart ??
                data.startTime;
              setPeriodStartDay(parsePeriodStartDay(raw));

              const firestoreName = data.name ?? data.displayName;
              if (firestoreName) {
                setUser((prev) => {
                  if (!prev) return prev;
                  if (prev.displayName === firestoreName) return prev;
                  const updated = Object.assign(
                    Object.create(Object.getPrototypeOf(prev)),
                    prev,
                    { displayName: firestoreName }
                  );
                  return updated;
                });
              }
            }
          },
          (err) => {
            console.warn("Failed to listen to user settings:", err);
          }
        );
      } else {
        setPeriodStartDay(25);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
      }
    };
  }, []);

  // Absolute session timeout
  useEffect(() => {
    if (!user) {
      localStorage.removeItem(LOGIN_TIME_KEY);
      return;
    }

    const loginTime = Number(
      localStorage.getItem(LOGIN_TIME_KEY)
    );

    // Tidak ada waktu login
    if (!loginTime) {
      return;
    }

    const elapsed = Date.now() - loginTime;
    const remainingTime = SESSION_TIMEOUT - elapsed;

    // Sudah lebih dari 1 jam
    if (remainingTime <= 0) {
      signOut(auth);
      localStorage.removeItem(LOGIN_TIME_KEY);
      return;
    }

    // Logout ketika tepat 1 jam
    const timeout = setTimeout(async () => {
      try {
        await signOut(auth);
      } finally {
        localStorage.removeItem(LOGIN_TIME_KEY);
      }
    }, remainingTime);

    return () => clearTimeout(timeout);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, periodStartDay, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
