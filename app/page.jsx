import KartuProduk from "@/components/KartuProduk";
import { buatClientServer } from "@/lib/supabase/server";
import { toko } from "@/lib/toko";

export const dynamic = "force-dynamic";

async function ambilDaftarProduk() {
  try {
    const supabase = buatClientServer();
    const { data, error } = await supabase
      .from("produk")
      .select("id, nama, harga, foto_url, kategori")
      .order("id", { ascending: true });

    if (error) {
      return {
        daftarProduk: [],
        pesanError:
          "Gagal mengambil data produk dari database. Periksa koneksi dan tabel produk di Supabase lalu coba muat ulang halaman.",
      };
    }

    return { daftarProduk: data ?? [], pesanError: null };
  } catch (err) {
    const pesanError =
      err instanceof Error && err.message.includes("Konfigurasi Supabase")
        ? err.message
        : "Gagal terhubung ke database Supabase. Periksa konfigurasi server lalu coba muat ulang halaman.";

    return { daftarProduk: [], pesanError };
  }
}

export default async function HalamanKatalog() {
  const { daftarProduk, pesanError } = await ambilDaftarProduk();

  return (
    <>
      <section className="py-10 sm:py-14">
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          {toko.nama}
        </h1>
        <p className="mt-3 max-w-xl text-lg text-teks-lembut">{toko.tagline}</p>
        <p className="mt-4 text-sm text-teks-lembut">{toko.jamBuka}</p>
      </section>

      <section aria-labelledby="judul-produk" className="flex flex-col gap-5">
        <h2 id="judul-produk" className="text-xl font-bold">
          Produk kami
        </h2>
        {pesanError ? (
          <div
            role="alert"
            className="rounded-xl border border-bahaya bg-permukaan px-4 py-3 text-sm text-bahaya"
          >
            {pesanError}
          </div>
        ) : daftarProduk.length === 0 ? (
          <p className="rounded-xl border border-garis bg-permukaan px-4 py-6 text-sm text-teks-lembut">
            Belum ada produk
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {daftarProduk.map((produk) => (
              <KartuProduk key={produk.id} produk={produk} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
