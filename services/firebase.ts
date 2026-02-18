
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, updateDoc, doc, setDoc, getDoc, deleteDoc } from "firebase/firestore";

const FIXED_CONFIG = {
  apiKey: "AIzaSyDr-ahAvLvasFVb2bnvpBlMDtFkzcCLanY",           
  authDomain: "ambiental-controle-de-pragas.firebaseapp.com",       
  projectId: "ambiental-controle-de-pragas",        
  storageBucket: "ambiental-controle-de-pragas.firebasestorage.app",    
  messagingSenderId: "790483459518",
  appId: "1:790483459518:web:869752452c0cb695302def",            
  measurementId: "G-PLPE7P4JP4"     
};

const getStoredConfig = () => {
  if (FIXED_CONFIG.apiKey && FIXED_CONFIG.projectId) {
    return FIXED_CONFIG;
  }
  const config = localStorage.getItem('firebase_config');
  return config ? JSON.parse(config) : null;
};

export const isFirebaseConfigured = () => {
  const config = getStoredConfig();
  return config && config.apiKey && config.projectId;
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

// --- LEADS ---
export const saveLead = async (lead: any) => {
  const db = getFirebaseDB();
  if (!db) return null;
  return await addDoc(collection(db, "leads"), {
    ...lead,
    status: 'novo',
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

// --- CATEGORIES ---
export const fetchCategories = async () => {
  const db = getFirebaseDB();
  if (!db) return [];
  try {
    const querySnapshot = await getDocs(collection(db, "categories"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    return [];
  }
};

export const saveCategory = async (category: any) => {
  const db = getFirebaseDB();
  if (!db) return;
  const { id, ...data } = category;
  if (id) {
    await setDoc(doc(db, "categories", id), data);
  } else {
    await addDoc(collection(db, "categories"), data);
  }
};

export const deleteCategory = async (id: string) => {
  const db = getFirebaseDB();
  if (!db) return;
  await deleteDoc(doc(db, "categories", id));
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

export const deleteService = async (id: string) => {
  const db = getFirebaseDB();
  if (!db) return;
  await deleteDoc(doc(db, "services", id));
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

// --- SETTINGS & INFO ---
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
    instagram: "@ambiental",
    status: "online"
  };
};
