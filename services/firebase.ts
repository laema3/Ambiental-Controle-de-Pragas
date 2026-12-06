
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import type { ServiceItem, CategoryRecord } from "../types";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  updateDoc, 
  doc, 
  setDoc, 
  getDoc, 
  deleteDoc,
  limit,
  initializeFirestore,
  Firestore
} from "firebase/firestore";
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL,
  FirebaseStorage
} from "firebase/storage";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  Auth,
  User
} from "firebase/auth";

const FIXED_CONFIG = {
  apiKey: "AIzaSyDr-ahAvLvasFVb2bnvpBlMDtFkzcCLanY",           
  authDomain: "ambiental-controle-de-pragas.firebaseapp.com",       
  projectId: "ambiental-controle-de-pragas",        
  storageBucket: "ambiental-controle-de-pragas.appspot.com",    
  messagingSenderId: "790483459518",
  appId: "1:790483459518:web:869752452c0cb695302def",            
  measurementId: "G-PLPE7P4JP4"     
};

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;
let authInstance: Auth | null = null;

export const isFirebaseConfigured = () => {
  return !!FIXED_CONFIG.apiKey && !!FIXED_CONFIG.projectId;
};

export const getFirebaseApp = (): FirebaseApp => {
  if (!appInstance) {
    const apps = getApps();
    if (apps.length === 0) {
      appInstance = initializeApp(FIXED_CONFIG);
    } else {
      appInstance = getApp();
    }
  }
  return appInstance;
};

export const getFirebaseDB = (): Firestore | null => {
  if (dbInstance) return dbInstance;

  try {
    const app = getFirebaseApp();
    
    // Garantir que o Firestore seja inicializado com a instância correta do App
    if (!dbInstance) {
      try {
        dbInstance = initializeFirestore(app, {
          experimentalForceLongPolling: true,
        });
      } catch (e: any) {
        // Se já foi inicializado (ex: hot reload), pega a instância existente
        if (e.code === 'failed-precondition' || e.message.includes('already been called')) {
           dbInstance = getFirestore(app);
        } else {
           throw e;
        }
      }
    }
    return dbInstance;
  } catch (error) {
    console.error("Erro Crítico ao inicializar Firestore:", error);
    return null;
  }
};

export const getFirebaseStorage = (): FirebaseStorage | null => {
  if (storageInstance) return storageInstance;

  try {
    const app = getFirebaseApp();
    
    if (!storageInstance) {
      storageInstance = getStorage(app);
    }
    return storageInstance;
  } catch (error) {
    console.error("Erro Crítico ao inicializar Storage:", error);
    return null;
  }
};

export const getFirebaseAuth = (): Auth => {
  if (!authInstance) {
    const app = getFirebaseApp();
    authInstance = getAuth(app);
  }
  return authInstance;
};

export const signInWithGoogle = async (): Promise<User | null> => {
  try {
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error: any) {
    if (error.code === 'auth/unauthorized-domain') {
      console.error("Erro: Domínio não autorizado no Firebase. Adicione os domínios do AI Studio no Console do Firebase (Autenticação > Configurações > Domínios autorizados).");
      // Lança o erro para que o AdminPanel possa mostrar uma mensagem amigável
      throw new Error("Domínio não autorizado. Adicione os domínios do AI Studio no Console do Firebase.");
    }
    console.error("Erro ao fazer login com Google:", error);
    throw error;
  }
};

export const logout = async () => {
  try {
    const auth = getFirebaseAuth();
    await signOut(auth);
  } catch (error) {
    console.error("Erro ao fazer logout:", error);
  }
};

export const onAuthChange = (callback: (user: User | null) => void) => {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, callback);
};

// --- FUNÇÕES DE DADOS ---

export const uploadImage = async (file: File, path: string): Promise<string | null> => {
  try {
    const storage = getFirebaseStorage();
    if (!storage) return null;

    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error("Erro ao fazer upload da imagem:", error);
    return null;
  }
};

export const saveLead = async (lead: any) => {
  try {
    const db = getFirebaseDB();
    if (!db) return null;
    return await addDoc(collection(db, "leads"), {
      ...lead,
      status: 'novo',
      created_at: new Date().toISOString()
    });
  } catch (e) {
    console.error("Erro ao salvar lead:", e);
    return null;
  }
};

export const sendNtfyNotification = async (lead: { nome: string; telefone: string; praga: string; detalhes?: string }, topicName?: string) => {
  try {
    const topic = (topicName && topicName.trim()) ? topicName.trim().replace(/[^a-zA-Z0-9_-]/g, '') : 'ambiental_pragas_leads';
    await fetch(`https://ntfy.sh/${topic}`, {
      method: 'POST',
      headers: {
        'Title': 'Novo Lead - Ambiental Pragas',
        'Priority': 'high',
        'Tags': 'rotating_light,bug,envelope'
      },
      body: `Nome: ${lead.nome}\nTelefone: ${lead.telefone}\nPraga: ${lead.praga}\nDetalhes: ${lead.detalhes || 'Nenhum'}`
    });
  } catch (e) {
    console.error("Erro ao enviar notificação ntfy:", e);
  }
};

export const fetchLeads = async () => {
  try {
    const db = getFirebaseDB();
    if (!db) return [];
    const q = query(collection(db, "leads"), orderBy("created_at", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error("Erro ao buscar leads:", e);
    return [];
  }
};

export const saveClientTicket = async (ticket: any) => {
  try {
    const db = getFirebaseDB();
    if (!db) return null;
    const docRef = await addDoc(collection(db, "client_tickets"), {
      ...ticket,
      status: 'Aberto',
      created_at: new Date().toISOString()
    });
    return docRef.id;
  } catch (e) {
    console.error("Erro ao salvar chamado:", e);
    return null;
  }
};

export const fetchClientTickets = async (clientEmail?: string) => {
  try {
    const db = getFirebaseDB();
    if (!db) return [];
    const q = query(collection(db, "client_tickets"), orderBy("created_at", "desc"));
    const querySnapshot = await getDocs(q);
    const tickets = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    if (clientEmail) {
      return tickets.filter((t: any) => t.email?.toLowerCase() === clientEmail.toLowerCase());
    }
    return tickets;
  } catch (e) {
    console.error("Erro ao buscar chamados:", e);
    return [];
  }
};

export const updateClientTicketStatus = async (id: string, status: string) => {
  try {
    const db = getFirebaseDB();
    if (!db) return;
    await updateDoc(doc(db, "client_tickets", id), { status });
  } catch (e) {
    console.error("Erro ao atualizar status do chamado:", e);
  }
};

export const saveClientReview = async (review: any) => {
  try {
    const db = getFirebaseDB();
    if (!db) return null;
    const docRef = await addDoc(collection(db, "client_reviews"), {
      ...review,
      created_at: new Date().toISOString()
    });
    return docRef.id;
  } catch (e) {
    console.error("Erro ao salvar avaliação:", e);
    return null;
  }
};

export const fetchClientReviews = async () => {
  try {
    const db = getFirebaseDB();
    if (!db) return [];
    const querySnapshot = await getDocs(collection(db, "client_reviews"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error("Erro ao buscar avaliações:", e);
    return [];
  }
};

export const updateLeadStatus = async (id: string, status: string) => {
  try {
    const db = getFirebaseDB();
    if (!db) return;
    await updateDoc(doc(db, "leads", id), { status });
  } catch (e) {
    console.error("Erro ao atualizar status:", e);
  }
};

export const deleteLead = async (id: string) => {
  try {
    const db = getFirebaseDB();
    if (!db) return;
    await deleteDoc(doc(db, "leads", id));
  } catch (e) {
    console.error("Erro ao deletar lead:", e);
  }
};

export const fetchCategories = async (): Promise<CategoryRecord[]> => {
  try {
    const db = getFirebaseDB();
    if (!db) return [];
    const querySnapshot = await getDocs(collection(db, "categories"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as Omit<CategoryRecord, 'id'>) }));
  } catch (e) {
    console.error("Erro ao buscar categorias:", e);
    return [];
  }
};

export const saveCategory = async (category: { id?: string; name: string; slug?: string }) => {
  try {
    const db = getFirebaseDB();
    if (!db) return null;
    if (category.id) {
      const { id, ...data } = category;
      await setDoc(doc(db, "categories", id), data, { merge: true });
      return id;
    } else {
      const docRef = await addDoc(collection(db, "categories"), category);
      return docRef.id;
    }
  } catch (e) {
    console.error("Erro ao salvar categoria:", e);
    return null;
  }
};

export const deleteCategory = async (id: string) => {
  try {
    const db = getFirebaseDB();
    if (!db) return false;
    await deleteDoc(doc(db, "categories", id));
    return true;
  } catch (e) {
    console.error("Erro ao deletar categoria:", e);
    return false;
  }
};

export const fetchServices = async (): Promise<ServiceItem[]> => {
  try {
    const db = getFirebaseDB();
    if (!db) return [];
    const querySnapshot = await getDocs(collection(db, "services"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as Omit<ServiceItem, 'id'>) }));
  } catch (e) {
    console.error("Erro ao buscar serviços:", e);
    return [];
  }
};

export const saveService = async (service: any) => {
  try {
    const db = getFirebaseDB();
    if (!db) return null;
    const { isDefaultFallback, ...cleanService } = service;
    if (cleanService.id && !String(cleanService.id).startsWith('default-')) {
      const { id, ...data } = cleanService;
      await setDoc(doc(db, "services", id), data, { merge: true });
      return id;
    } else {
      const { id, ...data } = cleanService;
      const docRef = await addDoc(collection(db, "services"), data);
      return docRef.id;
    }
  } catch (e) {
    console.error("Erro ao salvar serviço:", e);
    return null;
  }
};

export const deleteService = async (id: string) => {
  try {
    const db = getFirebaseDB();
    if (!db) return false;
    await deleteDoc(doc(db, "services", id));
    return true;
  } catch (e) {
    console.error("Erro ao deletar serviço:", e);
    return false;
  }
};

export const fetchTestimonials = async () => {
  try {
    const db = getFirebaseDB();
    if (!db) return [];
    const querySnapshot = await getDocs(collection(db, "testimonials"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error("Erro ao buscar depoimentos:", e);
    return [];
  }
};

export const getBannerSettings = async () => {
  try {
    const db = getFirebaseDB();
    if (!db) return null;
    const docSnap = await getDoc(doc(db, "settings", "hero"));
    return docSnap.exists() ? docSnap.data() : null;
  } catch (e) {
    console.error("Erro ao buscar banner:", e);
    return null;
  }
};

export const saveBusinessInfo = async (info: any) => {
  try {
    const db = getFirebaseDB();
    if (!db) return null;
    
    // Separa as configurações do Hero das configurações de Negócio
    // O AdminPanel passa tudo junto no objeto 'info', precisamos separar
    const businessData = { ...info };
    
    // Se tiver hero_image_url (que vem do AdminPanel como parte do businessInfo por conveniência),
    // salvamos na coleção 'settings/hero'
    if (businessData.hero_image_url) {
        await setDoc(doc(db, "settings", "hero"), { 
            hero_image_url: businessData.hero_image_url 
        }, { merge: true });
        
        // Remove do objeto business para não duplicar ou salvar no lugar errado
        delete businessData.hero_image_url;
    }

    return await setDoc(doc(db, "settings", "business"), businessData, { merge: true });
  } catch (e) {
    console.error("Erro ao salvar info comercial:", e);
    return null;
  }
};

export const getBusinessInfo = async () => {
  try {
    const db = getFirebaseDB();
    if (!db) return null;
    const docSnap = await getDoc(doc(db, "settings", "business"));
    return docSnap.exists() ? docSnap.data() : null;
  } catch (e) {
    console.error("Erro ao buscar info comercial:", e);
    return null;
  }
};

export const checkAdminAuth = async (user: string, pass: string): Promise<boolean> => {
  try {
    const db = getFirebaseDB();
    if (!db) return user === 'admin' && pass === 'admin'; // Fallback se offline

    const docSnap = await getDoc(doc(db, "settings", "auth"));
    
    // Se não existir configuração, cria o padrão admin/admin
    if (!docSnap.exists()) {
      await setDoc(doc(db, "settings", "auth"), { username: 'admin', password: 'admin' });
      return user === 'admin' && pass === 'admin';
    }

    const data = docSnap.data();
    return user === (data.username || 'admin') && pass === (data.password || 'admin');
  } catch (e) {
    console.error("Erro de autenticação:", e);
    // Em caso de erro (ex: offline), permite o padrão para não trancar o usuário
    return user === 'admin' && pass === 'admin';
  }
};

export const updateAdminPassword = async (newPassword: string) => {
  try {
    const db = getFirebaseDB();
    if (!db) throw new Error("Banco de dados indisponível");
    await setDoc(doc(db, "settings", "auth"), { password: newPassword }, { merge: true });
    return true;
  } catch (e) {
    console.error("Erro ao atualizar senha:", e);
    return false;
  }
};

export const resetAdminCredentials = async () => {
  try {
    const db = getFirebaseDB();
    if (!db) return false;
    await setDoc(doc(db, "settings", "auth"), { username: 'admin', password: 'admin' });
    return true;
  } catch (e) {
    console.error("Erro ao resetar credenciais:", e);
    return false;
  }
};

export const getAuthorizedEmails = async (): Promise<string[]> => {
  try {
    const db = getFirebaseDB();
    if (!db) return ['camillasites@gmail.com'];
    const docSnap = await getDoc(doc(db, "settings", "access"));
    if (docSnap.exists() && docSnap.data().emails) {
      return docSnap.data().emails;
    }
    return ['camillasites@gmail.com'];
  } catch (e) {
    return ['camillasites@gmail.com'];
  }
};

export const saveAuthorizedEmails = async (emails: string[]) => {
  try {
    const db = getFirebaseDB();
    if (!db) return false;
    await setDoc(doc(db, "settings", "access"), { emails });
    return true;
  } catch (e) {
    return false;
  }
};

export const checkFirestoreConnection = async (): Promise<boolean> => {
  try {
    const db = getFirebaseDB();
    if (!db) return false;
    
    // Tenta buscar um documento específico (mesmo que não exista, a conexão é testada)
    // Usar getDoc é mais rápido e menos restritivo que getDocs(collection)
    const docRef = doc(db, "settings", "business");
    
    const checkPromise = getDoc(docRef);
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout de conexão')), 5000)
    );
    
    await Promise.race([checkPromise, timeoutPromise]);
    console.log("Conexão com Firestore estabelecida com sucesso.");
    return true;
  } catch (e: any) {
    console.warn("Status do Banco: Offline ou Sem Resposta.", e.message);
    return false;
  }
};
