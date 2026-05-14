import { initializeApp, FirebaseApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  getDocs,
  Timestamp,
  Firestore,
} from "firebase/firestore";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  User,
  Auth,
} from "firebase/auth";
import { PendudukData } from "../data/wilayah";

// =====================================================
// KONFIGURASI FIREBASE
// =====================================================
// Konfigurasi default - bisa diubah melalui Settings
// =====================================================

const DEFAULT_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

const STORAGE_KEY = "firebase_config";

// Get config from localStorage or use default
export function getFirebaseConfig(): typeof DEFAULT_CONFIG {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // ignore
  }
  return DEFAULT_CONFIG;
}

// Save config to localStorage
export function saveFirebaseConfig(config: typeof DEFAULT_CONFIG): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  // Reload page to reinitialize Firebase
  window.location.reload();
}

// Clear config
export function clearFirebaseConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}

// Check if Firebase is configured
export function isFirebaseConfigured(): boolean {
  const config = getFirebaseConfig();
  return !!(config.apiKey && config.projectId && config.apiKey.length > 10);
}

// Initialize Firebase
let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

function initializeFirebase() {
  const config = getFirebaseConfig();
  
  if (isFirebaseConfigured()) {
    try {
      app = initializeApp(config);
      db = getFirestore(app);
      auth = getAuth(app);
    } catch (error) {
      console.error("Firebase initialization error:", error);
    }
  }
}

initializeFirebase();

export { db, auth };

// Collection name
const COLLECTION_NAME = "penduduk";

// =====================================================
// AUTH FUNCTIONS
// =====================================================

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  
  return onAuthStateChanged(auth, callback);
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  if (!auth) throw new Error("Firebase belum dikonfigurasi");
  
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  if (!auth) throw new Error("Firebase belum dikonfigurasi");
  
  const result = await createUserWithEmailAndPassword(auth, email, password);
  
  if (result.user) {
    await updateProfile(result.user, { displayName });
  }
  
  return result.user;
}

export async function logout(): Promise<void> {
  if (!auth) throw new Error("Firebase belum dikonfigurasi");
  await signOut(auth);
}

export async function resetPassword(email: string): Promise<void> {
  if (!auth) throw new Error("Firebase belum dikonfigurasi");
  await sendPasswordResetEmail(auth, email);
}

export function getCurrentUser(): User | null {
  return auth?.currentUser || null;
}

// =====================================================
// FIRESTORE FUNCTIONS
// =====================================================

export function subscribeToDatabase(
  onData: (data: PendudukData[]) => void,
  onError: (error: Error) => void
): () => void {
  if (!db) {
    onError(new Error("Firebase belum dikonfigurasi"));
    return () => {};
  }

  const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const data: PendudukData[] = [];
      snapshot.forEach((docSnap) => {
        const docData = docSnap.data();
        data.push({
          id: docSnap.id,
          nik: docData.nik || "",
          keterangan: docData.keterangan || "",
          nama: docData.nama || "",
          jenisPerolehan: docData.jenisPerolehan || "",
          npotkp: docData.npotkp || "",
          tahun: docData.tahun || "",
          bulan: docData.bulan || "",
          tanggal: docData.tanggal || "",
          namaKecamatan: docData.namaKecamatan || "",
        });
      });
      onData(data);
    },
    (error) => {
      console.error("Firestore subscription error:", error);
      onError(error);
    }
  );

  return unsubscribe;
}

export async function addPenduduk(data: Omit<PendudukData, "id">): Promise<string> {
  if (!db) throw new Error("Firebase belum dikonfigurasi");

  const docRef = await addDoc(collection(db, COLLECTION_NAME), {
    ...data,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  return docRef.id;
}

export async function updatePenduduk(id: string, data: Partial<PendudukData>): Promise<void> {
  if (!db) throw new Error("Firebase belum dikonfigurasi");

  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
}

export async function deletePenduduk(id: string): Promise<void> {
  if (!db) throw new Error("Firebase belum dikonfigurasi");

  const docRef = doc(db, COLLECTION_NAME, id);
  await deleteDoc(docRef);
}

export async function importPendudukBatch(dataArray: PendudukData[]): Promise<number> {
  if (!db) throw new Error("Firebase belum dikonfigurasi");

  const BATCH_SIZE = 500;
  let totalAdded = 0;

  const colRef = collection(db, COLLECTION_NAME);

  for (let i = 0; i < dataArray.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    const chunk = dataArray.slice(i, i + BATCH_SIZE);

    chunk.forEach((data) => {
      const docRef = doc(colRef);
      batch.set(docRef, {
        nik: data.nik,
        keterangan: data.keterangan,
        nama: data.nama,
        jenisPerolehan: data.jenisPerolehan,
        npotkp: data.npotkp,
        tahun: data.tahun,
        bulan: data.bulan,
        tanggal: data.tanggal,
        namaKecamatan: data.namaKecamatan,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    await batch.commit();
    totalAdded += chunk.length;
  }

  return totalAdded;
}

export async function deleteAllPenduduk(): Promise<void> {
  if (!db) throw new Error("Firebase belum dikonfigurasi");

  const colRef = collection(db, COLLECTION_NAME);
  const q = query(colRef);
  const snapshot = await getDocs(q);

  const BATCH_SIZE = 500;
  const docs = snapshot.docs;

  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    const chunk = docs.slice(i, i + BATCH_SIZE);

    chunk.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });

    await batch.commit();
  }
}

// Test Firebase connection
export async function testFirebaseConnection(): Promise<{ success: boolean; message: string }> {
  if (!db || !auth) {
    return { success: false, message: "Firebase belum dikonfigurasi" };
  }

  try {
    // Try to access Firestore
    const colRef = collection(db, COLLECTION_NAME);
    const q = query(colRef);
    await getDocs(q);
    
    return { success: true, message: "Koneksi berhasil!" };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Koneksi gagal";
    return { success: false, message: errorMessage };
  }
}
