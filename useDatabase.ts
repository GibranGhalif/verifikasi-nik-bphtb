import { useState, useEffect, useCallback } from "react";
import { PendudukData, initialDatabasePenduduk } from "../data/wilayah";
import {
  isFirebaseConfigured,
  subscribeToDatabase,
  addPenduduk,
  deletePenduduk,
  importPendudukBatch,
  deleteAllPenduduk,
} from "../lib/firebase";

const LOCAL_STORAGE_KEY = "nik_database";

export type DatabaseMode = "online" | "offline";

export interface UseDatabaseReturn {
  database: PendudukData[];
  isLoading: boolean;
  error: string | null;
  mode: DatabaseMode;
  isOnline: boolean;
  lastSync: Date | null;
  addData: (data: Omit<PendudukData, "id">) => Promise<void>;
  deleteData: (id: string) => Promise<void>;
  importData: (dataArray: PendudukData[]) => Promise<number>;
  clearAll: () => Promise<void>;
  switchMode: (newMode: DatabaseMode) => void;
  syncToCloud: () => Promise<void>;
}

export function useDatabase(): UseDatabaseReturn {
  const [database, setDatabase] = useState<PendudukData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<DatabaseMode>(() => {
    // Check if Firebase is configured
    if (isFirebaseConfigured()) {
      return "online";
    }
    return "offline";
  });
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const isOnline = mode === "online" && isFirebaseConfigured();

  // Load from localStorage
  const loadFromLocalStorage = useCallback(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setDatabase(parsed);
      } else {
        // Initialize with sample data
        setDatabase(initialDatabasePenduduk);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialDatabasePenduduk));
      }
      setIsLoading(false);
    } catch (err) {
      console.error("Error loading from localStorage:", err);
      setDatabase(initialDatabasePenduduk);
      setIsLoading(false);
    }
  }, []);

  // Save to localStorage
  const saveToLocalStorage = useCallback((data: PendudukData[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error("Error saving to localStorage:", err);
    }
  }, []);

  // Initialize database
  useEffect(() => {
    if (mode === "online" && isFirebaseConfigured()) {
      setIsLoading(true);
      setError(null);

      const unsubscribe = subscribeToDatabase(
        (data) => {
          setDatabase(data);
          setIsLoading(false);
          setLastSync(new Date());
          setError(null);
        },
        (err) => {
          console.error("Firebase error:", err);
          setError("Gagal terhubung ke database online. Beralih ke mode offline.");
          setMode("offline");
          loadFromLocalStorage();
        }
      );

      return () => unsubscribe();
    } else {
      loadFromLocalStorage();
    }
  }, [mode, loadFromLocalStorage]);

  // Add data
  const addData = useCallback(
    async (data: Omit<PendudukData, "id">) => {
      if (isOnline) {
        try {
          await addPenduduk(data);
        } catch (err) {
          console.error("Error adding to Firebase:", err);
          throw new Error("Gagal menambah data ke database online");
        }
      } else {
        const newData: PendudukData = {
          ...data,
          id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };
        setDatabase((prev) => {
          const updated = [newData, ...prev];
          saveToLocalStorage(updated);
          return updated;
        });
      }
    },
    [isOnline, saveToLocalStorage]
  );

  // Delete data
  const deleteData = useCallback(
    async (id: string) => {
      if (isOnline) {
        try {
          await deletePenduduk(id);
        } catch (err) {
          console.error("Error deleting from Firebase:", err);
          throw new Error("Gagal menghapus data dari database online");
        }
      } else {
        setDatabase((prev) => {
          const updated = prev.filter((p) => p.id !== id);
          saveToLocalStorage(updated);
          return updated;
        });
      }
    },
    [isOnline, saveToLocalStorage]
  );

  // Import data
  const importData = useCallback(
    async (dataArray: PendudukData[]): Promise<number> => {
      if (isOnline) {
        try {
          const count = await importPendudukBatch(dataArray);
          return count;
        } catch (err) {
          console.error("Error importing to Firebase:", err);
          throw new Error("Gagal mengimport data ke database online");
        }
      } else {
        const newData = dataArray.map((d, i) => ({
          ...d,
          id: `local_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`,
        }));
        setDatabase((prev) => {
          const updated = [...newData, ...prev];
          saveToLocalStorage(updated);
          return updated;
        });
        return dataArray.length;
      }
    },
    [isOnline, saveToLocalStorage]
  );

  // Clear all
  const clearAll = useCallback(async () => {
    if (isOnline) {
      try {
        await deleteAllPenduduk();
      } catch (err) {
        console.error("Error clearing Firebase:", err);
        throw new Error("Gagal menghapus semua data dari database online");
      }
    } else {
      setDatabase([]);
      saveToLocalStorage([]);
    }
  }, [isOnline, saveToLocalStorage]);

  // Switch mode
  const switchMode = useCallback((newMode: DatabaseMode) => {
    if (newMode === "online" && !isFirebaseConfigured()) {
      setError("Firebase belum dikonfigurasi. Silakan isi konfigurasi di src/lib/firebase.ts");
      return;
    }
    setMode(newMode);
    setError(null);
  }, []);

  // Sync local data to cloud
  const syncToCloud = useCallback(async () => {
    if (!isFirebaseConfigured()) {
      throw new Error("Firebase belum dikonfigurasi");
    }

    const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!localData) return;

    const parsed: PendudukData[] = JSON.parse(localData);
    if (parsed.length === 0) return;

    await importPendudukBatch(parsed);
    setLastSync(new Date());
  }, []);

  return {
    database,
    isLoading,
    error,
    mode,
    isOnline,
    lastSync,
    addData,
    deleteData,
    importData,
    clearAll,
    switchMode,
    syncToCloud,
  };
}
