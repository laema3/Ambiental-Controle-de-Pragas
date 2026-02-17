
import { createClient } from '@supabase/supabase-js';

// Busca chaves do localStorage ou usa placeholders
const getStoredConfig = () => ({
  url: localStorage.getItem('supabase_url') || "",
  key: localStorage.getItem('supabase_key') || ""
});

export const isSupabaseConfigured = () => {
  const { url, key } = getStoredConfig();
  return url.length > 10 && key.length > 10;
};

let supabaseInstance: any = null;

export const getSupabase = () => {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseInstance) {
    const { url, key } = getStoredConfig();
    supabaseInstance = createClient(url, key);
  }
  return supabaseInstance;
};

export const saveSupabaseConfig = (url: string, key: string) => {
  localStorage.setItem('supabase_url', url);
  localStorage.setItem('supabase_key', key);
  supabaseInstance = null; // Reseta instância para forçar reconexão
};

export interface Lead {
  id?: string;
  created_at?: string;
  nome: string;
  telefone: string;
  praga: string;
  detalhes: string;
  lido: boolean;
}
