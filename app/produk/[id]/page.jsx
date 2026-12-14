import Link from "next/link";
import { notFound } from "next/navigation";
import TombolWhatsApp from "@/components/TombolWhatsApp";
import { buatClientServer } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

const MAX_BIGINT = 9223372036854775807n;

async function ambilDetailProduk(id) {
  if (!/^\d+$/.test(id)) {
    return { produk: null, pesanError: null };
  }

  const idNumerik = BigInt(id);
  if (idNumerik < 1n || idNumerik > MAX_BIGINT) {
    return { produk: null, pesanError: null };
  }

  try {
    const supabase = buatClientServer();
    const { data, error } = await supabase
      .from("produk")
      .select("id, nama, harga, deskripsi, foto_url, kategori")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      return {
        produk: null,
        pesanError:
          "Gagal mengambil detail produk dari database. Periksa koneksi dan tabel produk di Supabase lalu coba muat ulang halaman.",
      };
    }

    return { produk: data, pesanError: null };
  } catch (err) {
    const pesanError =
      err instanceof Error && err.message.includes("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke database Supabase. Periksa konfigurasi server lalu coba muat ulang halaman.";

    return { produk: null, pesanError };
  }
}

export default async function HalamanDetailProduk({ params }) {
  const { id } = await params;
  const { produk, pesanError } = await ambilDetailProduk(id);

  if (pesanError) {
    return (
      <div className="py-8 md:py-12">
        <div
          role="alert"
          className="rounded-xl border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya"
        >
          {pesanError}
        </div>
      </div>
    );
  }

  if (!produk) {
    notFound();
  }

  return (
    <article className="grid gap-8 py-8 md:grid-cols-2 md:py-12">
      <img
        src={produk.foto_url}
        alt={produk.nama}
        className="aspect-square w-full rounded-2xl border border-garis bg-permukaan object-cover"
      />
      <div className="flex flex-col gap-4">
        <Link href="/" className="text-sm text-teks-lembut underline underline-offset-4 hover:text-utama">
          Kembali ke katalog
        </Link>
        <p className="text-sm text-teks-lembut">{produk.kategori}</p>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight">{produk.nama}</h1>
        <p className="self-start rounded-md bg-harga-latar px-3 py-1 text-xl font-bold text-harga">
          {formatRupiah(produk.harga)}
        </p>
        <p className="max-w-prose leading-relaxed text-teks-lembut">{produk.deskripsi}</p>
        <TombolWhatsApp produk={produk} />
      </div>
    </article>
  );
}
