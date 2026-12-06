import { useEffect, useState, type FormEvent } from 'react';
import { kelas as kelasList } from '../../data/site';
import { signInPlaceholder, signInWithCredentials } from '../../services/portalApi';
import { PortalIcons } from './PortalIcons';

export default function LoginPortal() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [regNama, setRegNama] = useState('');
  const [regWa, setRegWa] = useState('');
  const [regKelas, setRegKelas] = useState(kelasList[0]?.title ?? '');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    const slug = params.get('kelas');
    if (tab === 'register' || slug) {
      setActiveTab('register');
    }
    if (slug) {
      const found = kelasList.find((k) => k.slug === slug);
      if (found) setRegKelas(found.title);
    }
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = signInWithCredentials(identifier, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    window.location.href = result.session.role === 'admin' ? '/admin' : '/dashboard';
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = `Assalamu'alaikum, saya ${regNama || '-'} (WA: ${regWa || '-'}). Saya ingin daftar ${regKelas} di Santri Pedia. Mohon info pendaftaran dan pembayarannya. Terima kasih.`;
    window.open(`https://wa.me/6285724549981?text=${encodeURIComponent(text)}`, '_blank');
  };

  const enterPlaceholder = (role: 'student' | 'admin') => {
    signInPlaceholder(role);
    window.location.href = role === 'admin' ? '/admin' : '/dashboard';
  };

  const inputCls =
    'mt-1.5 w-full rounded-[8px] border-2 border-[#042c60]/25 bg-white px-4 py-3 text-[15px] font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none';

  const quickAccess = [
    { role: 'student' as const, title: 'Dashboard Peserta', email: 'peserta1@contoh.santripedia.id', icon: PortalIcons.book },
    { role: 'admin' as const, title: 'Dashboard Admin', email: 'admin@santripedia.id', icon: PortalIcons.grid },
  ];

  return (
    <div className="mx-auto max-w-xl space-y-8">
      {/* Form daftar & masuk: kartu kertas berbingkai navy dengan tab */}
      <div className="rounded-[16px] border-2 border-[#042c60] bg-[#fbfdff] p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b-2 border-dotted border-[#042c60]/25 pb-5">
          <img src="/images/logo.png" alt="Logo Santri Pedia" width="44" height="44" className="h-11 w-11 rounded-full object-cover" />
          <div>
            <p className="text-[17px] font-bold">Santri Pedia</p>
            <p className="font-mono text-[12px] text-[#47617f]">portal peserta &amp; admin</p>
          </div>
        </div>

        {/* Tab Daftar & Login */}
        <div role="tablist" aria-label="Pilih mode akses" className="mt-5 grid grid-cols-2 gap-1.5 rounded-[10px] border-2 border-[#042c60]/15 bg-[#edf5ff] p-1">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'register'}
            onClick={() => { setActiveTab('register'); setError(null); }}
            className={`min-h-[42px] rounded-[7px] text-sm font-bold transition ${
              activeTab === 'register'
                ? 'bg-[#042c60] text-[#ffd83d] shadow-sm'
                : 'text-[#042c60]/75 hover:bg-white/60 hover:text-[#042c60]'
            }`}
          >
            Daftar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'login'}
            onClick={() => { setActiveTab('login'); setError(null); }}
            className={`min-h-[42px] rounded-[7px] text-sm font-bold transition ${
              activeTab === 'login'
                ? 'bg-[#042c60] text-[#ffd83d] shadow-sm'
                : 'text-[#042c60]/75 hover:bg-white/60 hover:text-[#042c60]'
            }`}
          >
            Login
          </button>
        </div>

        {activeTab === 'login' ? (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-identifier" className="block text-sm font-bold">Email atau Nomor WhatsApp</label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="nama@domain.com atau 08xxxxxxxxxx"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-sm font-bold">Kata Sandi</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className={inputCls}
              />
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-[8px] border-2 border-[#991b1b]/30 bg-[#fee2e2] px-4 py-3 text-sm font-semibold text-[#991b1b]">
                <span className="mt-0.5 shrink-0">{PortalIcons.xCircle({ className: 'h-4 w-4' })}</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[54px] w-full items-center justify-center rounded-[10px] bg-[#042c60] px-6 text-base font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
            >
              Masuk ke Portal
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-nama" className="block text-sm font-bold">Nama Lengkap</label>
              <input
                id="reg-nama"
                type="text"
                required
                value={regNama}
                onChange={(e) => setRegNama(e.target.value)}
                placeholder="Nama lengkap kamu"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="reg-wa" className="block text-sm font-bold">Nomor WhatsApp</label>
              <input
                id="reg-wa"
                type="tel"
                required
                inputMode="tel"
                value={regWa}
                onChange={(e) => setRegWa(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="reg-kelas" className="block text-sm font-bold">Pilih Kelas</label>
              <select
                id="reg-kelas"
                value={regKelas}
                onChange={(e) => setRegKelas(e.target.value)}
                className={inputCls}
              >
                {kelasList.map((k) => (
                  <option key={k.slug} value={k.title}>{k.title}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[54px] w-full items-center justify-center rounded-[10px] bg-[#042c60] px-6 text-base font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
            >
              Daftar via WhatsApp
            </button>
            <p className="text-center text-[13px] font-medium text-[#47617f]">
              Pendaftaran diteruskan ke WhatsApp admin Santri Pedia untuk konfirmasi dan pembayaran.
            </p>
          </form>
        )}
      </div>

      {/* Akses cepat placeholder: bingkai kuning ala kartu fitur landing */}
      <div className="rounded-[16px] bg-[#ffd83d] p-4 sm:p-5">
        <div className="rounded-[12px] border border-[#042c60]/15 bg-[#fbfdff]">
          <p className="flex items-center gap-2 rounded-t-[12px] bg-[#fff1a8] px-5 py-3 text-sm font-bold">
            Akses cepat
            <span className="ml-auto rounded-[6px] bg-[#042c60] px-2 py-0.5 font-mono text-[11px] font-normal text-[#ffd83d]">sementara</span>
          </p>
          <ul className="divide-y-2 divide-dotted divide-[#042c60]/25 px-5">
            {quickAccess.map((q) => (
              <li key={q.role}>
                <button
                  type="button"
                  onClick={() => enterPlaceholder(q.role)}
                  className="group flex min-h-[72px] w-full items-center gap-3 py-4 text-left"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#042c60]">
                    {q.icon({ className: 'h-5 w-5' })}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold group-hover:underline group-hover:underline-offset-4">{q.title}</span>
                    <span className="block truncate font-mono text-[12px] text-[#47617f]">{q.email}</span>
                  </span>
                  <span className="shrink-0 rounded-[8px] bg-[#042c60] px-3.5 py-2 text-xs font-bold text-[#ffd83d]">Buka</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="border-t-2 border-dotted border-[#042c60]/25 px-5 py-4 text-[13px] leading-relaxed text-[#47617f]">
            Kredensial di atas juga bisa diketik di form dengan kata sandi apa saja (minimal 4 karakter). Akses ini dipakai selama backend masih disiapkan.
          </p>
        </div>
      </div>
    </div>
  );
}
