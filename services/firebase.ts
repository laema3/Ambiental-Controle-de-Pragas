
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, updateDoc, doc, setDoc, getDoc, deleteDoc } from "firebase/firestore";

// ==========================================================
// COLE SUAS CREDENCIAIS AQUI PARA DEIXAR FIXO PERMANENTE:
// ==========================================================
const FIXED_CONFIG = {
  apiKey: "AIzaSyDr-ahAvLvasFVb2bnvpBlMDtFkzcCLanY",           // Cole seu apiKey aqui
  authDomain: "ambiental-controle-de-pragas.firebaseapp.com",       // Cole seu authDomain aqui
  projectId: "ambiental-controle-de-pragas",        // Cole seu projectId aqui
  storageBucket: "ambiental-controle-de-pragas.firebasestorage.app",    // Cole seu storageBucket aqui
  messagingSenderId: "790483459518",// Cole seu messagingSenderId aqui
  appId: "1:790483459518:web:869752452c0cb695302def",            // Cole seu appId aqui
  measurementId: "G-PLPE7P4JP4"     // Opcional
};

const getStoredConfig = () => {
  // Se as chaves fixas acima estiverem preenchidas, usa elas
  if (FIXED_CONFIG.apiKey && FIXED_CONFIG.projectId) {
    return FIXED_CONFIG;
  }
  // Caso contrário, tenta pegar do localStorage (método antigo)
  const config = localStorage.getItem('firebase_config');
  return config ? JSON.parse(config) : null;
};

export const isFirebaseConfigured = () => {
  const config = getStoredConfig();
  return config && config.apiKey && config.projectId;
};

// Indica se está usando o modo fixo ou manual
export const isUsingFixedConfig = () => {
  return !!(FIXED_CONFIG.apiKey && FIXED_CONFIG.projectId);
};

let app: any = null;
let db: any = null;

const initFirebase = () => {
  const config = getStoredConfig();
  if (!config) return null;

  try {
    if (getApps().length === 0) {
      app = initializeApp(config);
    } else {
      app = getApp();
    }
    db = getFirestore(app);
    return { db };
  } catch (error) {
    console.error("Erro ao inicializar Firebase:", error);
    return null;
  }
};

export const getFirebaseDB = () => {
  if (!db) initFirebase();
  return db;
};

export const saveFirebaseConfig = (config: object) => {
  localStorage.setItem('firebase_config', JSON.stringify(config));
};

// --- LEADS ---
export const saveLead = async (lead: any) => {
  const db = getFirebaseDB();
  if (!db) return null;
  return await addDoc(collection(db, "leads"), {
    ...lead,
    status: 'pendente',
    created_at: new Date().toISOString()
  });
};

export const fetchLeads = async () => {
  const db = getFirebaseDB();
  if (!db) return [];
  try {
    const q = query(collection(db, "leads"), orderBy("created_at", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error("Erro fetchLeads:", e);
    return [];
  }
};

export const updateLeadStatus = async (id: string, status: string) => {
  const db = getFirebaseDB();
  if (!db) return;
  const leadRef = doc(db, "leads", id);
  await updateDoc(leadRef, { status });
};

export const deleteLead = async (id: string) => {
  const db = getFirebaseDB();
  if (!db) return;
  await deleteDoc(doc(db, "leads", id));
};

// --- SERVICES ---
export const fetchServices = async () => {
  const db = getFirebaseDB();
  if (!db) return [];
  try {
    const querySnapshot = await getDocs(collection(db, "services"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    return [];
  }
};

export const saveService = async (service: any) => {
  const db = getFirebaseDB();
  if (!db) return;
  const { id, ...data } = service;
  if (id) {
    await setDoc(doc(db, "services", id), data);
  } else {
    await addDoc(collection(db, "services"), data);
  }
};

// --- TESTIMONIALS ---
export const fetchTestimonials = async () => {
  const db = getFirebaseDB();
  if (!db) return [];
  try {
    const querySnapshot = await getDocs(collection(db, "testimonials"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    return [];
  }
};

export const saveTestimonial = async (testimonial: any) => {
  const db = getFirebaseDB();
  if (!db) return;
  await addDoc(collection(db, "testimonials"), testimonial);
};

export const deleteTestimonial = async (id: string) => {
  const db = getFirebaseDB();
  if (!db) return;
  await deleteDoc(doc(db, "testimonials", id));
};

// --- SETTINGS & BUSINESS INFO ---
export const saveBannerSettings = async (url: string) => {
  const db = getFirebaseDB();
  if (!db) return null;
  return await setDoc(doc(db, "settings", "hero"), { hero_image_url: url }, { merge: true });
};

export const getBannerSettings = async () => {
  const db = getFirebaseDB();
  if (!db) return null;
  const docRef = doc(db, "settings", "hero");
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

export const saveBusinessInfo = async (info: any) => {
  const db = getFirebaseDB();
  if (!db) return null;
  return await setDoc(doc(db, "settings", "business"), info, { merge: true });
};

export const getBusinessInfo = async () => {
  const db = getFirebaseDB();
  if (!db) return null;
  const docRef = doc(db, "settings", "business");
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : {
    whatsapp: "(11) 99999-9999",
    email: "contato@ambiental.com.br",
    address: "Uberaba, MG",
    instagram: "@ambiental"
  };
};
