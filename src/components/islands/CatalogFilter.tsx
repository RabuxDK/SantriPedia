import { useEffect, useRef, useState } from 'react';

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

const Icon = {
  user: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" strokeLinecap="round" /></svg>
  ),
  lessons: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10.5 9.8v4.4l4-2.2z" fill="currentColor" stroke="none" /></svg>
  ),
  award: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]" aria-hidden="true"><circle cx="12" cy="9" r="5.5" /><path d="M8.8 13.5 7.5 21l4.5-2.4L16.5 21l-1.3-7.5" strokeLinejoin="round" /></svg>
  ),
  file: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]" aria-hidden="true"><path d="M6 3h8l4 4v14H6z" strokeLinejoin="round" /><path d="M14 3v4h4" strokeLinejoin="round" /></svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" strokeLinecap="round" /></svg>
  ),
};

export default function CatalogFilter({ classes }: { classes: CatalogClass[] }) {
  const [active, setActive] = useState('Semua');
  const [idx, setIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const visible = classes.filter((c) => {
    if (active === 'Semua') return true;
    if (active === 'Video Eksklusif') return false; // belum ada produk video — dijelaskan di section terpisah
    return c.categories.includes(active);
  });

  useEffect(() => {
    setIdx(0);
    trackRef.current?.scrollTo({ left: 0 });
  }, [active]);

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-card]');
    const w = card ? card.offsetWidth + 20 : 340;
    setIdx(Math.min(visible.length - 1, Math.round(el.scrollLeft / w)));
  };

  const go = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-card]');
    const w = card ? card.offsetWidth + 20 : 340;
    const target = Math.max(0, Math.min(visible.length - 1, idx + dir));
    setIdx(target);
    el.scrollTo({ left: target * w, behavior: 'smooth' });
  };

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-card]');
    const w = card ? card.offsetWidth + 20 : 340;
    setIdx(i);
    el.scrollTo({ left: i * w, behavior: 'smooth' });
  };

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
        <div className="relative mt-10">
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Geser untuk memilih kelas"
          >
            {visible.map((c) => (
              <article
                key={c.slug}
                data-card
                className="lift flex w-[82%] shrink-0 snap-start flex-col rounded-[22px] border border-[#042c60]/12 bg-white p-3 shadow-[0_14px_30px_-18px_rgba(4,44,96,.35)] sm:w-[320px]"
              >
                <div className="relative overflow-hidden rounded-[16px]" style={{ background: c.pastel }}>
                  <img src={c.image} alt={`Suasana ${c.title} Santri Pedia`} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                  <span className="absolute left-3 top-3 rounded-full bg-[#042c60]/90 px-3 py-1 text-[11px] font-bold text-[#ffe95c]">{c.type}</span>
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                  <h3 className="text-[19px] font-bold leading-snug">{c.title}</h3>
                  <p className="mt-1.5 text-[15px] font-medium text-[#47617f]">Tutor Santri Pedia</p>
                  <p className="text-[15px] font-medium text-[#47617f]">Pengantar: {c.category}</p>
                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[13.5px] font-medium text-[#33475e]">
                    <span className="flex items-center gap-2 text-[#7a8ca3]"><span className="text-[#7a8ca3]">{Icon.user}</span><span className="text-[#33475e]">Maks 30 Peserta</span></span>
                    <span className="flex items-center gap-2"><span className="text-[#7a8ca3]">{Icon.lessons}</span>{c.meetings}</span>
                    <span className="flex items-center gap-2"><span className="text-[#7a8ca3]">{Icon.award}</span>Sertifikat</span>
                    <span className="flex items-center gap-2"><span className="text-[#7a8ca3]">{Icon.file}</span>Modul Kelas (PDF)</span>
                  </div>
                  <p className="mt-3 flex items-center gap-2 text-[13.5px] font-semibold text-[#47617f]"><span className="text-[#7a8ca3]">{Icon.clock}</span>{c.schedule}</p>
                  <p className={`mt-4 ${c.price.startsWith('Rp') ? 'text-[26px] font-extrabold tracking-tight' : 'text-lg font-extrabold'}`}>{c.price}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-[10px] bg-[#d3f36b] px-3.5 py-2 text-[13px] font-bold text-[#2b3a12]">▥ {c.level}</span>
                    <span className="rounded-[10px] px-3.5 py-2 text-[13px] font-bold text-[#042c60]" style={{ background: c.pastel }}>{c.category}</span>
                    <a href={`/kelas/${c.slug}`} className="ml-auto text-[13.5px] font-bold text-[#0b7ab8] underline-offset-4 hover:underline">Detail Kelas →</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {visible.length > 1 && (
            <div className="mt-2 flex items-center justify-center gap-4">
              <button onClick={() => go(-1)} aria-label="Kelas sebelumnya" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#042c60]/20 bg-white text-lg font-bold transition hover:border-[#1cb0f6] hover:text-[#0b7ab8]">‹</button>
              <div className="flex items-center gap-1.5">
                {visible.map((c, i) => (
                  <button key={c.slug} onClick={() => goTo(i)} aria-label={`Ke kelas ${c.title}`} className={`h-2 rounded-full transition-all duration-300 ${i === idx ? 'w-7 bg-[#1d4ed8]' : 'w-2 bg-[#042c60]/20'}`}></button>
                ))}
              </div>
              <button onClick={() => go(1)} aria-label="Kelas berikutnya" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#042c60]/20 bg-white text-lg font-bold transition hover:border-[#1cb0f6] hover:text-[#0b7ab8]">›</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
