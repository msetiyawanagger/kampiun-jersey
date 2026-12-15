"use server";

import { redirect } from "next/navigation";
import { buatClientSesi } from "@/lib/supabase/server";

export async function loginAdmin(_prevState, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "Email dan password wajib diisi.",
      email,
    };
  }

  let berhasil = false;

  try {
    const supabase = await buatClientSesi();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const pesanBawaan = error.message?.toLowerCase() ?? "";

      if (pesanBawaan.includes("invalid login credentials")) {
        return {
          error: "Email atau password salah. Periksa kembali lalu coba lagi.",
          email,
        };
      }

      if (pesanBawaan.includes("email not confirmed")) {
        return {
          error: "Email belum dikonfirmasi di Supabase Auth.",
          email,
        };
      }

      return {
        error: "Gagal masuk. Periksa email dan password lalu coba lagi.",
        email,
      };
    }

    berhasil = true;
  } catch (err) {
    const pesan =
      err instanceof Error && err.message.includes("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke layanan autentikasi. Periksa konfigurasi server lalu coba lagi.";

    return {
      error: pesan,
      email,
    };
  }

  if (berhasil) {
    redirect("/admin");
  }

  return { error: null, email };
}

export async function keluarAdmin() {
  try {
    const supabase = await buatClientSesi();
    await supabase.auth.signOut();
  } catch {
    // Tetap arahkan ke halaman login meskipun sesi tidak dapat dihapus.
  }

  redirect("/admin/login");
}
