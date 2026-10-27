// ============================================================
// CONFIGURAÇÃO DO SUPABASE
// Project Settings > API: copie a Project URL e a chave pública (anon/publishable).
// Nunca coloque a chave service_role no navegador.
// ============================================================
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

export const SUPABASE_URL = "https://euywtotjyvclkegmcaew.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_SXMELnx_EMbk30nztxY6AA_zETK_VlE";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

export function configuracaoValida() {
  return !SUPABASE_URL.includes("COLE_AQUI") && !SUPABASE_ANON_KEY.includes("COLE_AQUI");
}
