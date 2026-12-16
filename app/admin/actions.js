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

export async function gantiPasswordAdmin(_prevState, formData) {
  const passwordBaru = String(formData.get("password_baru") ?? "");
  const konfirmasiPassword = String(formData.get("konfirmasi_password") ?? "");

  try {
    const supabase = await buatClientSesi();
    const {
      data: { user },
      error: errorUser,
    } = await supabase.auth.getUser();

    if (errorUser || !user) {
      return {
        status: "error",
        pesan: "Anda belum masuk. Silakan masuk sebagai admin terlebih dahulu.",
      };
    }

    if (passwordBaru.length < 8) {
      return {
        status: "error",
        pesan: "Password baru minimal 8 karakter.",
      };
    }

    if (passwordBaru !== konfirmasiPassword) {
      return {
        status: "error",
        pesan: "Konfirmasi password tidak sama dengan password baru.",
      };
    }

    const { error: errorUpdate } = await supabase.auth.updateUser({
      password: passwordBaru,
    });

    if (errorUpdate) {
      const pesanBawaan = errorUpdate.message?.toLowerCase() ?? "";

      if (pesanBawaan.includes("different from the old password")) {
        return {
          status: "error",
          pesan: "Password baru tidak boleh sama dengan password lama.",
        };
      }

      if (pesanBawaan.includes("weak") || pesanBawaan.includes("least")) {
        return {
          status: "error",
          pesan: "Password baru terlalu lemah. Gunakan minimal 8 karakter dengan kombinasi yang kuat.",
        };
      }

      return {
        status: "error",
        pesan: "Gagal mengganti password. Silakan masuk ulang lalu coba lagi.",
      };
    }

    return {
      status: "sukses",
      pesan: "Password berhasil diperbarui.",
    };
  } catch (err) {
    const pesan =
      err instanceof Error && err.message.includes("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke layanan autentikasi. Periksa konfigurasi server lalu coba lagi.";

    return {
      status: "error",
      pesan,
    };
  }
}
