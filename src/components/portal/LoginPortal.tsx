import { useState, type FormEvent } from 'react';
import { signInPlaceholder, signInWithCredentials } from '../../services/portalApi';
import { PortalIcons } from './PortalIcons';

export default function LoginPortal() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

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

  const enterPlaceholder = (role: 'student' | 'admin') => {
    signInPlaceholder(role);
    window.location.href = role === 'admin' ? '/admin' : '/dashboard';
  };

  const inputCls =
    'mt-1.5 w-full rounded-[12px] border border-[#647c99]/70 bg-white px-4 py-3 text-[15px] font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none';

  return (
    <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="rounded-[24px] border border-[#042c60]/12 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <img
            src="/images/logo.png"
            alt="Logo Santri Pedia"
            width="48"
            height="48"
            className="h-12 w-12 rounded-full object-cover"
          />
          <div>
            <h1 className="font-display text-[28px] leading-tight text-[#042c60] sm:text-[32px]">Masuk Portal</h1>
            <p className="text-xs font-medium text-[#47617f]">Santri Pedia · Peserta & Admin</p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#47617f]">
          Gunakan email atau nomor WhatsApp terdaftar. Selama backend Bun + Elysia.js + PostgreSQL masih disiapkan, Anda juga dapat memakai tombol akses cepat placeholder di samping.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-identifier" className="block text-sm font-bold text-[#042c60]">
              Email atau Nomor WhatsApp
            </label>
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
            <label htmlFor="login-password" className="block text-sm font-bold text-[#042c60]">
              Kata Sandi
            </label>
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
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[12px] border border-[#991b1b]/25 bg-[#fee2e2] px-4 py-3 text-sm font-semibold text-[#991b1b]"
            >
              <span className="mt-0.5 shrink-0">{PortalIcons.xCircle({ className: 'h-4 w-4' })}</span>
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#042c60] px-6 text-[15px] font-bold text-[#ffe95c] transition-colors hover:bg-[#032244]"
          >
            Masuk ke Portal
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#47617f]">
          Belum punya akun kelas?{' '}
          <a href="/daftar" className="font-bold text-[#0b5e8a] underline underline-offset-2">
            Daftar kelas di sini
          </a>
        </p>
      </div>

      <div className="flex flex-col justify-between rounded-[24px] border border-[#042c60]/12 bg-[#edf5ff] p-6 sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff3b0] px-3 py-1 text-xs font-bold text-[#042c60]">
            Akses Placeholder Sementara
          </span>
          <h2 className="font-display mt-4 text-[24px] leading-tight text-[#042c60]">
            Coba kedua dashboard langsung
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#47617f]">
            Pilih peran di bawah untuk menguji alur belajar video, progres 100%, penerbitan sertifikat otomatis, manajemen kelas, dan simulasi status transaksi gateway.
          </p>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => enterPlaceholder('student')}
              className="flex min-h-[68px] w-full items-center justify-between gap-3 rounded-[16px] border border-[#042c60]/15 bg-white p-4 text-left transition-colors hover:border-[#042c60] hover:bg-[#f4f9ff]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#ddf4ff] text-[#0b5e8a]">
                  {PortalIcons.book({ className: 'h-5 w-5' })}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#042c60]">Masuk Dashboard Peserta</p>
                  <p className="truncate text-xs font-medium text-[#47617f]">
                    peserta1@contoh.santripedia.id
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#042c60] px-3.5 py-1.5 text-xs font-bold text-[#ffe95c]">
                Buka
              </span>
            </button>

            <button
              type="button"
              onClick={() => enterPlaceholder('admin')}
              className="flex min-h-[68px] w-full items-center justify-between gap-3 rounded-[16px] border border-[#042c60]/15 bg-white p-4 text-left transition-colors hover:border-[#042c60] hover:bg-[#f4f9ff]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#fff3b0] text-[#042c60]">
                  {PortalIcons.grid({ className: 'h-5 w-5' })}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#042c60]">Masuk Dashboard Admin</p>
                  <p className="truncate text-xs font-medium text-[#47617f]">
                    admin@santripedia.id
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#042c60] px-3.5 py-1.5 text-xs font-bold text-[#ffe95c]">
                Buka
              </span>
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-dashed border-[#042c60]/20 pt-4 text-xs leading-relaxed text-[#47617f]">
          Kredensial simulasi di atas juga bisa diketik langsung pada form di samping dengan kata sandi apa saja (minimal 4 karakter).
        </div>
      </div>
    </div>
  );
}
