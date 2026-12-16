"use client";

import { useActionState } from "react";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";
import { gantiPasswordAdmin } from "@/app/admin/actions";

const stateAwal = { status: null, pesan: "" };

export default function FormGantiPassword() {
  const [state, formAction, sedangProses] = useActionState(gantiPasswordAdmin, stateAwal);

  return (
    <form action={formAction} className="flex max-w-sm flex-col gap-4">
      {state?.pesan && (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "rounded-lg border border-bahaya bg-permukaan px-3 py-2 text-sm text-bahaya"
              : "rounded-lg border border-utama bg-permukaan px-3 py-2 text-sm text-utama"
          }
        >
          {state.pesan}
        </p>
      )}
      <Input
        label="Password baru"
        name="password_baru"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <Input
        label="Ulangi password baru"
        name="konfirmasi_password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <Tombol type="submit" className="self-start" disabled={sedangProses}>
        {sedangProses ? "Menyimpan..." : "Simpan password"}
      </Tombol>
    </form>
  );
}
