import { useEffect, useState } from 'react';

export default function RegistrationForm({ kelasOptions, kelasSlugs = [] }: { kelasOptions: string[]; kelasSlugs?: string[] }) {
  const [nama, setNama] = useState('');
  const [wa, setWa] = useState('');
  const [kelas, setKelas] = useState(kelasOptions[0] ?? '');
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('kelas');
    if (slug) {
      const idx = kelasSlugs.indexOf(slug);
      if (idx >= 0) setKelas(kelasOptions[idx]);
    }
  }, []);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `Assalamu'alaikum, saya ${nama || '-'} (WA: ${wa || '-'}). Saya ingin daftar ${kelas} di Santri Pedia. Mohon info pendaftaran dan pembayarannya. Terima kasih.`;
    window.open(`https://wa.me/6285724549981?text=${encodeURIComponent(text)}`, '_blank');
  };
  const inputCls = 'w-full rounded-[12px] border border-[#042c60]/20 bg-white px-4 py-3 text-[15px] font-medium text-[#042c60] placeholder:text-[#47617f]/60 focus:border-[#1cb0f6] focus:outline-none';
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="nama" className="mb-1.5 block text-sm font-bold">Nama Lengkap</label>
        <input id="nama" required value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama kamu" className={inputCls} />
      </div>
      <div>
        <label htmlFor="nowa" className="mb-1.5 block text-sm font-bold">Nomor WhatsApp</label>
        <input id="nowa" required value={wa} onChange={(e) => setWa(e.target.value)} placeholder="08xxxxxxxxxx" inputMode="tel" className={inputCls} />
      </div>
      <div>
        <label htmlFor="kelas" className="mb-1.5 block text-sm font-bold">Pilih Kelas</label>
        <select id="kelas" value={kelas} onChange={(e) => setKelas(e.target.value)} className={inputCls}>
          {kelasOptions.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      </div>
      <button type="submit" className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#042c60] px-6 text-base font-bold text-[#ffe95c] transition hover:bg-[#032244]">
        Kirim via WhatsApp
      </button>
      <p className="text-center text-[13px] font-medium text-[#47617f]">Tombol di atas membuka WhatsApp admin Santri Pedia dengan pesan yang sudah terisi otomatis.</p>
    </form>
  );
}
