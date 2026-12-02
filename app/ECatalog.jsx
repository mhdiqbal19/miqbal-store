"use client";

/**
 * E-Catalog Produk — Next.js (App Router) + Tailwind CSS + lucide-react
 *
 * Install:  npm i lucide-react
 * Pakai:    simpan sebagai  app/catalog/ECatalog.jsx  lalu di app/page.jsx:
 *             import ECatalog from "./catalog/ECatalog";
 *             export default function Page() { return <ECatalog />; }
 *
 * Edit produk & kontak toko -> lihat bagian PENGATURAN TOKO & DATA PRODUK di paling bawah file.
 */

import { useEffect, useMemo, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  Search,
  ShoppingBag,
  Star,
  X,
  Store,
  MessageCircle,
  PackageSearch,
  Flame,
  BadgePercent,
  Check,
  ShieldCheck,
  Sparkles,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const SHOPEE = "#EE4D2D";
const PER_HALAMAN = 8; // jumlah produk per halaman (kelipatan 4 agar grid rapi)

/* ---------- helpers ---------- */
/** Daftar nomor halaman dengan elipsis, mis. [1, "...", 4, 5, 6, "...", 9] */
const daftarHalaman = (aktif, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, aktif - 1, aktif, aktif + 1]);
  const arr = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out = [];
  arr.forEach((n, i) => {
    if (i && n - arr[i - 1] > 1) out.push("...");
    out.push(n);
  });
  return out;
};

/**
 * Kelompok kategori yang tampil sebagai tombol filter.
 * Tiap produk punya `kategori` sendiri (bebas), lalu dipetakan ke kelompok di sini.
 * Kategori yang belum didaftarkan otomatis jadi kelompoknya sendiri.
 */
const KELOMPOK = {
  Fashion: "Fashion",
  "Jas Hujan": "Fashion",
  Sepatu: "Olahraga",
  "Pakaian Olahraga": "Olahraga",
  Perkakas: "Rumah & Alat",
  Kesehatan: "Rumah & Alat",
  "Rumah Tangga": "Rumah & Alat",
  Elektronik: "Elektronik",
};
const kelompokDari = (p) => KELOMPOK[p.kategori] ?? p.kategori;

const cocokKategori = (p, k) => k === "Semua" || kelompokDari(p) === k;

const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

const ribuan = (n) =>
  n >= 1000
    ? `${(n / 1000).toFixed(1).replace(".", ",").replace(",0", "")}rb`
    : `${n}`;

const diskon = (p) => Math.round((1 - p.hargaPromo / p.hargaNormal) * 100);

const badgeStyle = (b) => {
  if (b === "Terlaris") return "bg-amber-400 text-amber-950";
  if (b === "Baru") return "bg-emerald-500 text-white";
  return "bg-[#EE4D2D] text-white"; // Diskon / lainnya
};

/* ---------- komponen utama ---------- */
export default function ECatalog() {
  const [query, setQuery] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [aktif, setAktif] = useState(null); // produk yang dibuka di modal
  const [halaman, setHalaman] = useState(1);

  const daftarKategori = useMemo(
    () => ["Semua", ...new Set(PRODUK.map(kelompokDari))],
    [],
  );

  const hasil = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUK.filter((p) => {
      const cocokNama = p.nama.toLowerCase().includes(q);
      const cocokKat = cocokKategori(p, kategori);
      return cocokNama && cocokKat;
    });
  }, [query, kategori]);

  const totalHalaman = Math.max(1, Math.ceil(hasil.length / PER_HALAMAN));
  const halamanAktif = Math.min(halaman, totalHalaman);
  const tampil = hasil.slice((halamanAktif - 1) * PER_HALAMAN, halamanAktif * PER_HALAMAN);

  const ke = (n) => {
    setHalaman(n);
    document.getElementById("daftar-produk")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className={`${jakarta.className} min-h-screen bg-[#F8FAFC] text-slate-800`}
    >
      {/* ========== STICKY HEADER ========== */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold leading-tight tracking-tight sm:text-xl">
              {TOKO.nama}
            </h1>
            <p className="truncate text-[11px] text-slate-500 sm:text-sm">
              {TOKO.tagline}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        {/* ========== HERO BANNER ========== */}
        <section className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#EE4D2D] via-[#F4623A] to-amber-400 p-5 text-white shadow-lg shadow-orange-200/60 sm:p-8">
          <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/15" />
          <div className="pointer-events-none absolute -bottom-12 right-10 h-28 w-28 rounded-full bg-white/10" />
          <ShoppingBag
            size={110}
            strokeWidth={1.2}
            className="pointer-events-none absolute -bottom-4 right-3 rotate-12 text-white/20 sm:right-10 sm:h-40 sm:w-40"
          />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur">
              <Sparkles size={13} /> Dipilih khusus buat kamu
            </span>
            <h2 className="mt-3 max-w-xs text-2xl font-extrabold leading-tight sm:max-w-lg sm:text-4xl">
              Rekomendasi barang bagus,{" "}
              <span className="rounded-lg bg-white px-2 py-0.5 text-[#EE4D2D]">
                harga hemat
              </span>
            </h2>
            <p className="mt-3 max-w-xs text-sm text-white/90 sm:max-w-md">
              Tinggal klik produk favoritmu, checkout langsung di Shopee.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href="#katalog"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-5 text-xs font-bold text-[#EE4D2D] shadow-md transition active:scale-95"
              >
                Lihat Produk <ArrowDown size={14} />
              </a>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-2 text-[11px] font-semibold">
                <ShieldCheck size={13} /> {PRODUK.length} produk pilihan
              </span>
            </div>
          </div>
        </section>

        {/* ========== SEARCH + KATEGORI ========== */}
        <section
          id="katalog"
          className="sticky top-[61px] scroll-mt-16 z-20 -mx-4 mt-4 bg-[#F8FAFC]/90 px-4 pb-3 pt-2 backdrop-blur sm:top-[65px]"
        >
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHalaman(1);
              }}
              placeholder="Cari produk..."
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-10 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#EE4D2D] focus:ring-4 focus:ring-orange-100"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery("");
                  setHalaman(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {daftarKategori.map((k) => {
              const on = kategori === k;
              return (
                <button
                  key={k}
                  onClick={() => {
                    setKategori(k);
                    setHalaman(1);
                  }}
                  aria-pressed={on}
                  className={`rounded-full px-4 py-2 text-[13px] font-semibold transition active:scale-95 ${
                    on
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300"
                  }`}
                >
                  {k}
                </button>
              );
            })}
          </div>
        </section>

        {/* ========== GRID PRODUK ========== */}
        <p id="daftar-produk" className="mb-3 mt-2 scroll-mt-44 text-xs text-slate-500">
          {hasil.length} produk{kategori !== "Semua" && ` · ${kategori}`}
          {totalHalaman > 1 && ` · Halaman ${halamanAktif} dari ${totalHalaman}`}
        </p>

        {hasil.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl bg-white py-16 text-center shadow-sm">
            <PackageSearch size={44} className="text-slate-300" />
            <p className="mt-3 font-semibold">Produk tidak ditemukan</p>
            <p className="text-sm text-slate-500">
              Coba kata kunci atau kategori lain.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {tampil.map((p) => (
              <ProductCard key={p.id} p={p} onOpen={() => setAktif(p)} />
            ))}
          </div>
        )}

        {totalHalaman > 1 && (
          <nav
            aria-label="Navigasi halaman"
            className="mt-8 flex items-center justify-center gap-1.5"
          >
            <button
              onClick={() => ke(halamanAktif - 1)}
              disabled={halamanAktif === 1}
              aria-label="Halaman sebelumnya"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition enabled:active:scale-95 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            {daftarHalaman(halamanAktif, totalHalaman).map((n, idx) =>
              n === "..." ? (
                <span key={`gap-${idx}`} className="px-1 text-slate-400">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  onClick={() => ke(n)}
                  aria-current={n === halamanAktif ? "page" : undefined}
                  className={`h-10 min-w-10 rounded-xl border px-3 text-sm font-semibold transition active:scale-95 ${
                    n === halamanAktif
                      ? "border-[#EE4D2D] bg-[#EE4D2D] text-white shadow-md shadow-orange-200"
                      : "border-slate-200 bg-white text-slate-600 shadow-sm"
                  }`}
                >
                  {n}
                </button>
              )
            )}

            <button
              onClick={() => ke(halamanAktif + 1)}
              disabled={halamanAktif === totalHalaman}
              aria-label="Halaman berikutnya"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition enabled:active:scale-95 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </nav>
        )}

        <footer className="mt-12 border-t border-slate-200 pt-5 text-center">
          <p className="mx-auto max-w-sm text-[11px] leading-relaxed text-slate-500">
            🛍️ Halaman ini berisi link afiliasi Shopee. Belanja lewat sini bisa
            memberi kami komisi kecil, tanpa biaya tambahan untukmu.
          </p>
          <p className="mt-2 text-[11px] text-slate-400">
            © {new Date().getFullYear()} {TOKO.nama}
          </p>
        </footer>
      </main>

      {aktif && <ProductModal p={aktif} onClose={() => setAktif(null)} />}
    </div>
  );
}

/* ---------- kartu produk ---------- */
function ProductCard({ p, onOpen }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white p-2 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.12)] ring-1 ring-slate-100 transition hover:shadow-[0_10px_30px_-10px_rgba(15,23,42,0.2)] sm:p-3">
      <button
        onClick={onOpen}
        aria-label={`Lihat detail ${p.nama}`}
        className="relative block aspect-square w-full overflow-hidden rounded-xl bg-slate-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.gambar}
          alt={p.nama}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {p.badge && (
          <span
            className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[10px] font-bold shadow ${badgeStyle(
              p.badge,
            )}`}
          >
            {p.badge}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3
          onClick={onOpen}
          className="line-clamp-2 min-h-[2.5rem] cursor-pointer text-[13px] font-semibold leading-snug hover:text-[#EE4D2D] sm:text-sm"
        >
          {p.nama}
        </h3>

        <div className="mt-2">
          <p className="text-base font-extrabold leading-none text-[#EE4D2D] sm:text-lg">
            {rupiah(p.hargaPromo)}
          </p>
          {p.hargaNormal > p.hargaPromo && (
            <p className="mt-1 text-[11px] text-slate-400 line-through">
              {rupiah(p.hargaNormal)}
            </p>
          )}
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          <span className="font-semibold text-slate-700">{p.rating}</span>
          <span className="text-slate-300">|</span>
          <span>{ribuan(p.terjual)} terjual</span>
        </div>

        <a
          href={p.linkShopee}
          target="_blank"
          rel="noopener noreferrer sponsored nofollow"
          className="mt-3 flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-110 active:scale-95 sm:text-sm"
          style={{ backgroundColor: SHOPEE }}
        >
          <ShoppingBag size={15} /> Beli di Shopee
        </a>
      </div>
    </article>
  );
}

/* ---------- modal detail ---------- */
function ProductModal({ p, onClose }) {
  const [varian, setVarian] = useState(p.varian?.[0] ?? null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={p.nama}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl md:flex-row"
      >
        <button
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 shadow transition hover:bg-white"
        >
          <X size={18} />
        </button>

        <div className="relative aspect-[16/10] w-full shrink-0 bg-slate-100 md:aspect-square md:w-1/2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.gambar}
            alt={p.nama}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {p.badge && (
            <span
              className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold shadow ${badgeStyle(
                p.badge,
              )}`}
            >
              {p.badge}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto p-5 md:p-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {p.kategori}
          </span>
          <h2 className="mt-1 text-lg font-extrabold leading-snug sm:text-xl">
            {p.nama}
          </h2>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-700">{p.rating}</span>
            <span className="text-slate-300">|</span>
            <span>{ribuan(p.terjual)} terjual</span>
          </div>

          <div className="mt-4 flex items-end gap-2 rounded-2xl bg-orange-50 px-4 py-3">
            <p className="text-2xl font-extrabold leading-none text-[#EE4D2D]">
              {rupiah(p.hargaPromo)}
            </p>
            {p.hargaNormal > p.hargaPromo && (
              <>
                <p className="text-xs text-slate-400 line-through">
                  {rupiah(p.hargaNormal)}
                </p>
                <span className="ml-auto rounded-md bg-[#EE4D2D] px-2 py-0.5 text-[11px] font-bold text-white">
                  -{diskon(p)}%
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {p.deskripsi}
          </p>

          {p.varian?.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-slate-700">
                Pilih varian:{" "}
                <span className="font-medium text-slate-500">{varian}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {p.varian.map((v) => {
                  const on = v === varian;
                  return (
                    <button
                      key={v}
                      onClick={() => setVarian(v)}
                      className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        on
                          ? "border-[#EE4D2D] bg-orange-50 text-[#EE4D2D]"
                          : "border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {on && <Check size={12} />} {v}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <a
            href={p.linkShopee}
            target="_blank"
            rel="noopener noreferrer sponsored nofollow"
            className="mt-6 flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:brightness-110 active:scale-[0.98]"
            style={{ backgroundColor: SHOPEE }}
          >
            <ShoppingBag size={18} /> Checkout via Shopee
          </a>
          <p className="mt-2 text-center text-[11px] text-slate-400">
            Kamu akan diarahkan ke Shopee. harga tetap sama dong.
          </p>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   PENGATURAN TOKO & DATA PRODUK  —  EDIT DI SINI
   ===================================================================== */

const TOKO = {
  nama: "miqbal store",
  tagline: "Rekomendasi Produk Low Budget",
  shopee: "https://shopee.co.id/username_toko_kamu", // ganti dengan profil Shopee
  whatsapp:
    "https://wa.me/6281234567890?text=Halo%20kak,%20mau%20tanya%20produk", // ganti nomor
};

/**
 * Tambah produk = tambah satu objek baru ke array ini.
 * `linkShopee` = link afiliasi kamu (shope.ee/xxxx atau s.shopee.co.id/xxxx dari Shopee Affiliate Program).
 * Field `badge` & `varian` boleh dikosongkan (null / []).
 * `terjual` berupa angka (1200 akan tampil "1,2rb terjual").
 */
const PRODUK = [
  {
    id: 2,
    nama: "Jas Hujan Gamis Anak Muslimah Bahan PVC karet tebal kuat elastis",
    kategori: "Jas Hujan",
    hargaNormal: 120000,
    hargaPromo: 55000,
    rating: 4.8,
    terjual: 2200,
    badge: "Terlaris",
    gambar:
      "https://down-id.img.susercontent.com/file/id-11134201-81ztk-mu9i5emu6y2v6e.webp",
    deskripsi:
      "Jas hujan gamis anak muslimah dengan bahan PVC karet tebal, kuat, dan elastis. Cocok untuk aktivitas sehari-hari di cuaca hujan.",
    varian: [
      "Krem",
      "Biru Navi",
      "Merah Marun",
      "Hijau Tua",
      "Ungu Kuromi",
      "Dusty Pink Kuromi",
      "Blue Sky Kuromi",
      "Hijau Army Kuromi",
    ],
    linkShopee: "https://s.shopee.co.id/2LaJsJ0StW",
  },
  {
    id: 1,
    nama: "Jas Hujan Setelan MERUS Raincoat Pria Wanita Tebal dan Anti Rembes PVC 0.25 (celana full siler)",
    kategori: "Jas Hujan",
    hargaNormal: 160000,
    hargaPromo: 63000,
    rating: 4.9,
    terjual: 10001,
    badge: "Terlaris",
    gambar:
      "https://down-id.img.susercontent.com/file/id-11134207-7rbk1-majvemtwoj4p42.webp",
    deskripsi:
      "Jas Hujan Raincoat Mantel Hujan Pria Wanita Remaja Dewasa Setelan Celana Bahan PVC 0,25 Tebal Lentur Anti Rembes 100%",
    varian: [
      "Hitam",
      "Biru",
      "Hijau Army",
      "Merah",
      "Cream",
      "Sage",
      "Lilak",
      "Dusty Pink",
    ],
    linkShopee: "https://s.shopee.co.id/6fjJ0DYR6i",
  },
  {
    id: 3,
    nama: "Sepatu Lari Pria Wanita Adizero Evo SL Ringan Nyaman",
    kategori: "Sepatu",
    hargaNormal: 488000,
    hargaPromo: 488000,
    rating: 4.9,
    terjual: 1000,
    badge: "Baru",
    gambar:
      "https://down-id.img.susercontent.com/file/id-11134207-81zte-mf4uadgfe3gv1c",
    deskripsi:
      "Sepatu lari pria dan wanita dengan desain sporty yang ringan dan nyaman dipakai lari, gym, maupun harian. Tersedia banyak pilihan warna dan ukuran 36-45 EU. Bisa COD.",
    varian: [
      "EVO SL Hijau",
      "EVO SL Putih",
      "EVO SL Hitam",
      "EVO SL Krem",
      "Hitam Merah",
      "Lucid Lemon",
    ],
    linkShopee: "https://s.shopee.co.id/9zzl1yWG3d",
  },
  {
    id: 4,
    nama: "Setelan Kaos Running Dry Fit KOZZO + Celana Pendek Pria Tanpa Saku",
    kategori: "Pakaian Olahraga",
    hargaNormal: 145500,
    hargaPromo: 54592,
    rating: 4.9,
    terjual: 10000,
    badge: "Diskon 62%",
    gambar:
      "https://down-id.img.susercontent.com/file/sg-11134201-8258l-mvwxv6xo3r41f8",
    deskripsi:
      "Setelan kaos dan celana pendek bahan dry fit yang ringan, adem, dan cepat kering. Celana tanpa saku sehingga tidak mengganggu saat bergerak. Cocok untuk lari, gym, atau harian.",
    varian: ["Hitam", "Putih", "Merah", "Abu", "Navy", "Hijau Army", "Maroon"],
    linkShopee: "https://s.shopee.co.id/70M9SWpxjG",
  },
  {
    id: 5,
    nama: "Jas Hujan Anak Jumpsuit PVC Tebal Usia 1-6 Tahun",
    kategori: "Jas Hujan",
    hargaNormal: 102000,
    hargaPromo: 51000,
    rating: 4.9,
    terjual: 10000,
    badge: "Diskon 50%",
    gambar:
      "https://down-id.img.susercontent.com/file/id-11134207-7ra0i-mbs8p9xezic05b",
    deskripsi:
      "Jas hujan jumpsuit anak bahan PVC tebal, elastis, anti air dan anti angin. Dilengkapi resleting dan kancing snap, serta tali hoodie di leher. Untuk usia 1-6 tahun.",
    varian: [
      "Hitam",
      "Dusty Pink",
      "Merah Tua",
      "Biru Tua",
      "Lilac",
      "Sage",
      "Krem",
    ],
    linkShopee: "https://s.shopee.co.id/LpFWInrQG",
  },
  {
    id: 6,
    nama: "Isku Kunci Sok Set 53 Pcs Socket 1/4 Inch Tool Kit Lengkap",
    kategori: "Perkakas",
    hargaNormal: 235694,
    hargaPromo: 235694,
    rating: 4.9,
    terjual: 10000,
    badge: "Terlaris",
    gambar:
      "https://down-id.img.susercontent.com/file/id-11134207-81ztn-muda2g36p1xk59",
    deskripsi:
      "Set kunci sok 53 pcs (drive 1/4 inch) lengkap dengan mata sok dan drill bit. Cocok untuk perawatan motor, mobil, dan perbaikan di rumah. Garansi 12 bulan.",
    varian: ["53Pc 24G (Upg 2026)", "53Pc 72G (Upg 2026)"],
    linkShopee: "https://s.shopee.co.id/5qAC4cvq0X",
  },
  {
    id: 7,
    nama: "No Void Minds FORMLOCK Oversized T-Shirt Core",
    kategori: "Fashion",
    hargaNormal: 66000,
    hargaPromo: 99900,
    rating: 4.9,
    terjual: 10000,
    badge: "Diskon 34%",
    gambar:
      "https://down-id.img.susercontent.com/file/id-11134207-822wj-mofb91nb747g93",
    deskripsi:
      "Kaos oversized bahan katun FORMLOCK yang lebih berisi, tidak mudah lemas, dan tetap rapi saat dipakai. Model longgar, lengan pendek, cocok untuk harian.",
    varian: ["Charcoal", "Smoke", "Ash", "Steel", "Oatmeal", "Cloud", "Espresso", "Wood", "Umber", "Silver", "Carbon", "Roast"],
    linkShopee: "https://s.shopee.co.id/1gKd707amq",
  },
  {
    id: 8,
    nama: "Timbangan Badan Digital Kaca Tempered Layar LCD Max 180kg",
    kategori: "Kesehatan",
    hargaNormal: 49900,
    hargaPromo: 93800,
    rating: 4.9,
    terjual: 10000,
    badge: "Diskon 55%",
    gambar:
      "https://down-id.img.susercontent.com/file/sg-11134201-8258y-mtdlpt9kdh52b5",
    deskripsi:
      "Timbangan badan digital dengan permukaan kaca tempered dan layar LCD. Kapasitas hingga 180 kg, pengukuran akurat. Pilihan model baterai atau USB charge.",
    varian: ["Hitam + Baterai", "Hitam + USB Charge", "Pink + Baterai", "Pink + USB Charge"],
    linkShopee: "https://s.shopee.co.id/6L6SfdMv2H",
  },
  {
    id: 9,
    nama: "Headset Kabel Type C dan Lightning",
    kategori: "Elektronik",
    hargaNormal: 148000,
    hargaPromo: 148000,
    rating: 4.8,
    terjual: 114,
    badge: null,
    gambar:
      "https://down-id.img.susercontent.com/file/id-11134207-81ztf-mrextwvd2epz2d",
    deskripsi:
      "Headset berkabel dengan pilihan konektor Type C atau Lightning. Praktis untuk musik, telepon, dan video tanpa perlu baterai.",
    varian: ["Type C", "Type Lightning"],
    linkShopee: "https://s.shopee.co.id/3B9QtpUAdU",
  },
  {
    id: 10,
    nama: "Kaos Kaki Sport 3/4 Pria Wanita Paket 5 Pasang",
    kategori: "Fashion",
    hargaNormal: 22331,
    hargaPromo: 35000,
    rating: 4.8,
    terjual: 10000,
    badge: "Diskon 36%",
    gambar:
      "https://down-id.img.susercontent.com/file/id-11134207-81ztq-muls6jxrzfgj6c",
    deskripsi:
      "Paket 5 pasang kaos kaki sport 3/4 di atas mata kaki. Bahan katun, poliester, dan spandex yang halus, tebal, dan nyaman. Ukuran 37-43.",
    varian: ["Hitam", "Abu-Abu", "Putih", "Random Warna"],
    linkShopee: "https://s.shopee.co.id/3VmHIS3CPQ",
  },
];
