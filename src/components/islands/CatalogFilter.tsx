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

// Chart batang kesulitan: jumlah batang terisi = tingkat (1 pemula, 2 semua tingkat/menengah, 3 lanjutan)
const levelRank = (level: string) => (/lanjut|mahir/i.test(level) ? 3 : /pemula|dasar/i.test(level) ? 1 : 2);
function LevelBars({ level }: { level: string }) {
  const rank = levelRank(level);
  return (
    <svg viewBox="0 0 16 14" className="h-[13px] w-[15px] shrink-0" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect key={i} x={i * 5.5} y={9 - i * 4.5} width="4" height={5 + i * 4.5} rx="1" fill="#042c60" fillOpacity={i < rank ? 1 : 0.22} />
      ))}
    </svg>
  );
}

export default function CatalogFilter({ classes }: { classes: CatalogClass[] }) {
  const [active, setActive] = useState('Semua');
  const [stops, setStops] = useState<number[]>([0]);
  const [stopIdx, setStopIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const visible = classes.filter((c) => {
    if (active === 'Semua') return true;
    if (active === 'Video Eksklusif') return false; // belum ada produk video — dijelaskan di section terpisah
    return c.categories.includes(active);
  });

  const computeStops = () => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-card]');
    const w = card ? card.offsetWidth + 20 : 340;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const raw = visible.map((_, i) => Math.min(i * w, max));
    const uniq = [...new Set(raw)];
    setStops(uniq.length ? uniq : [0]);
    const nearest = uniq.reduce((best, v, i) => (Math.abs(v - el.scrollLeft) < Math.abs(uniq[best] - el.scrollLeft) ? i : best), 0);
    setStopIdx(nearest);
  };

  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    setStopIdx(0);
    const t = setTimeout(computeStops, 60);
    const onResize = () => computeStops();
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(t); window.removeEventListener('resize', onResize); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || stops.length < 2) return;
    const nearest = stops.reduce((best, v, i) => (Math.abs(v - el.scrollLeft) < Math.abs(stops[best] - el.scrollLeft) ? i : best), 0);
    if (nearest !== stopIdx) setStopIdx(nearest);
  };

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const target = Math.max(0, Math.min(stops.length - 1, i));
    setStopIdx(target);
    el.scrollTo({ left: stops[target], behavior: 'smooth' });
  };

  const go = (dir: number) => goTo(stopIdx + dir);

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter kelas">
        {FILTERS.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={active === f}
            onClick={() => setActive(f)}
            className={`min-h-[42px] rounded-[8px] border px-5 text-sm font-bold transition ${
              active === f
                ? 'border-[#042c60] bg-[#042c60] text-[#ffd83d]'
                : 'border-[#042c60]/20 bg-white text-[#042c60] hover:border-[#2b8fe6]'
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
            className="flex snap-x snap-proximity gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Geser untuk memilih kelas"
          >
            {visible.map((c) => (
              <article
                key={c.slug}
                data-card
                className="lift flex w-[82%] shrink-0 snap-start flex-col rounded-[16px] border-2 border-[#042c60] bg-white p-3 sm:w-[320px]"
              >
                <div className="relative overflow-hidden rounded-[16px]" style={{ background: c.pastel }}>
                  <img src={c.image} alt={`Suasana ${c.title} Santri Pedia`} className="aspect-[16/8] w-full object-cover" loading="lazy" />
                  <span className="absolute left-3 top-3 rounded-full bg-[#042c60]/90 px-3 py-1 text-[11px] font-bold text-[#ffe95c]">{c.type}</span>
                  <span className="absolute bottom-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold text-[#042c60] shadow-sm" style={{ background: c.pastel }}>{c.category}</span>
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
                  <h3 className="text-[18px] font-bold leading-snug">{c.title}</h3>
                  <p className="mt-1 text-[13px] font-medium text-[#47617f]">Tutor Santri Pedia</p>
                  <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[13px] font-medium text-[#33475e]">
                    <span className="flex items-center gap-2"><span className="text-[#7a8ca3]">{Icon.user}</span>Maks 30 Peserta</span>
                    <span className="flex items-center gap-2"><span className="text-[#7a8ca3]">{Icon.lessons}</span>{c.meetings}</span>
                    <span className="flex items-center gap-2"><span className="text-[#7a8ca3]">{Icon.award}</span>Sertifikat</span>
                    <span className="flex items-center gap-2"><span className="text-[#7a8ca3]">{Icon.file}</span>Modul Kelas (PDF)</span>
                    <span className="col-span-2 flex items-center gap-2 font-semibold"><span className="text-[#7a8ca3]">{Icon.clock}</span>{c.schedule.replace(/\u2013[\d.]+/, '')}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2.5 border-t border-[#042c60]/8 pt-3.5">
                    <p className={`${c.price.startsWith('Rp') ? 'text-[22px] font-extrabold leading-none tracking-tight' : 'text-[14.5px] font-extrabold leading-tight'}`}>{c.price}</p>
                    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] bg-[#ffd83d] px-2.5 py-1 text-[11.5px] font-bold text-[#042c60]"><LevelBars level={c.level} />{c.level}</span>
                    <a href={`/kelas/${c.slug}`} aria-label={`Detail ${c.title}`} className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#042c60] text-base font-bold text-[#ffe95c] transition hover:bg-[#032244]">→</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {stops.length > 1 && (
            <div className="mt-2 flex items-center justify-center gap-4">
              <button onClick={() => go(-1)} aria-label="Kelas sebelumnya" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#042c60]/20 bg-white text-lg font-bold transition hover:border-[#2b8fe6] hover:text-[#0b7ab8]">‹</button>
              <div className="flex items-center gap-1.5">
                {stops.map((v, i) => (
                  <button key={v} onClick={() => goTo(i)} aria-label={`Ke posisi ${i + 1}`} className={`h-2 rounded-full transition-all duration-300 ${i === stopIdx ? 'w-7 bg-[#2b8fe6]' : 'w-2 bg-[#042c60]/20'}`}></button>
                ))}
              </div>
              <button onClick={() => go(1)} aria-label="Kelas berikutnya" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#042c60]/20 bg-white text-lg font-bold transition hover:border-[#2b8fe6] hover:text-[#0b7ab8]">›</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
