import { createClient } from "@supabase/supabase-js";

/**
 * Membuat client Supabase di sisi server memakai SUPABASE_SECRET_KEY.
 * Hanya digunakan di server untuk membaca data publik karena RLS aktif.
 */
export function buatClientServer() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap. Pastikan SUPABASE_URL dan SUPABASE_SECRET_KEY sudah diisi di environment variable."
    );
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
