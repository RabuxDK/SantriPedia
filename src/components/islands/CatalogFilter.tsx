import { useState } from 'react';

export interface CatalogClass {
  slug: string;
  title: string;
  category: string;
  categories: string[];
  level: string;
  arabic: string;
  meetings: string;
  schedule: string;
  price: string;
  type: string;
  pastel: string;
  image: string;
  desc: string;
}

const FILTERS = ['Semua', 'Nahwu', 'Shorof', 'Muhadatsah', 'Balaghah', 'Live Zoom', 'Video Eksklusif'];

export default function CatalogFilter({ classes }: { classes: CatalogClass[] }) {
  const [active, setActive] = useState('Semua');
  const visible = classes.filter((c) => {
    if (active === 'Semua') return true;
    if (active === 'Video Eksklusif') return false; // belum ada produk video — dijelaskan di section terpisah
    return c.categories.includes(active);
  });
  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter kelas">
        {FILTERS.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={active === f}
            onClick={() => setActive(f)}
            className={`min-h-[42px] rounded-full border px-5 text-sm font-bold transition ${
              active === f
                ? 'border-[#1cb0f6] bg-[#1cb0f6] text-white'
                : 'border-[#042c60]/20 bg-white text-[#042c60] hover:border-[#1cb0f6]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      {active === 'Video Eksklusif' ? (
        <div className="mx-auto mt-10 max-w-2xl rounded-[20px] border border-[#042c60]/10 bg-[#dff7ec] p-7 text-center">
          <p className="text-lg font-bold">Video Eksklusif sedang disiapkan</p>
          <p className="mt-2 text-[15px] leading-relaxed text-[#47617f]">
            Produk video berbayar dengan akses login peserta adalah bagian dari sistem website Santri Pedia yang sedang
            dibangun. Untuk sekarang, semua kelas berjalan live via Zoom dan rekamannya tersedia untuk peserta.
          </p>
          <a href="/kelas" className="mt-5 inline-flex min-h-[46px] items-center rounded-full bg-[#042c60] px-6 text-sm font-bold text-[#ffe95c]">
            Lihat Kelas Live
          </a>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((c) => (
            <article key={c.slug} className="lift soft-card flex flex-col overflow-hidden rounded-[20px] border border-[#042c60]/10 bg-white">
              <div className="relative h-40 overflow-hidden" style={{ background: c.pastel }}>
                <img src={c.image} alt={`Suasana ${c.title} Santri Pedia`} className="h-full w-full object-cover" loading="lazy" />
                <span className="absolute left-3 top-3 rounded-full bg-[#042c60] px-3 py-1 text-[11px] font-bold text-[#ffe95c]">{c.type}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0b7ab8]">{c.level} · {c.category}</p>
                <h3 className="mt-2 text-lg font-bold leading-snug">{c.title}</h3>
                <p className="mt-1 text-sm font-medium text-[#47617f]">Tutor Santri Pedia</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#47617f]">{c.desc}</p>
                <ul className="mt-4 space-y-1.5 text-[13px] font-semibold">
                  <li>◷ {c.meetings} · {c.schedule}</li>
                  <li>✓ Sertifikat &nbsp; ✓ Modul PDF</li>
                </ul>
                <p className="mt-4 text-xl"><span className="hl-price">{c.price}</span></p>
                <a href={`/kelas/${c.slug}`} className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#042c60] px-5 text-sm font-bold text-white transition hover:bg-[#032244]">
                  Detail Kelas
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
