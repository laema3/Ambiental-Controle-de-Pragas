
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, updateDoc, doc, setDoc, getDoc } from "firebase/firestore";
import { getStorage, ref, uploadString, getDownloadURL } from "firebase/storage";

const getStoredConfig = () => {
  const config = localStorage.getItem('firebase_config');
  return config ? JSON.parse(config) : null;
};

export const isFirebaseConfigured = () => {
  const config = getStoredConfig();
  return config && config.apiKey && config.projectId;
};

let app: any = null;
let db: any = null;
let storage: any = null;

const initFirebase = () => {
  if (!isFirebaseConfigured()) return null;
  const config = getStoredConfig();
  if (getApps().length === 0) {
    app = initializeApp(config);
  } else {
    app = getApp();
  }
  db = getFirestore(app);
  storage = getStorage(app);
  return { db, storage };
};

export const getFirebaseDB = () => {
  if (!db) initFirebase();
  return db;
};

export const getFirebaseStorage = () => {
  if (!storage) initFirebase();
  return storage;
};

export const saveFirebaseConfig = (config: object) => {
  localStorage.setItem('firebase_config', JSON.stringify(config));
};

// Helpers para Leads
export const saveLead = async (lead: any) => {
  const db = getFirebaseDB();
  if (!db) return null;
  return await addDoc(collection(db, "leads"), {
    ...lead,
    created_at: new Date().toISOString()
  });
};

export const fetchLeads = async () => {
  const db = getFirebaseDB();
  if (!db) return [];
  const q = query(collection(db, "leads"), orderBy("created_at", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Helpers para Settings
export const saveBannerSettings = async (url: string) => {
  const db = getFirebaseDB();
  if (!db) return null;
  return await setDoc(doc(db, "settings", "hero"), { hero_image_url: url });
};

export const getBannerSettings = async () => {
  const db = getFirebaseDB();
  if (!db) return null;
  const docRef = doc(db, "settings", "hero");
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};
