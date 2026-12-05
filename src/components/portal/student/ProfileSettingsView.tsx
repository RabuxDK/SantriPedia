import { useEffect, useState, type FormEvent } from 'react';
import type { PortalUser, ProfileUpdateInput } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface ProfileSettingsViewProps {
  user: PortalUser;
  roleLabel?: string;
  onSaveProfile: (input: ProfileUpdateInput) => void;
}

export default function ProfileSettingsView({
  user,
  roleLabel = 'Peserta',
  onSaveProfile,
}: ProfileSettingsViewProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [whatsapp, setWhatsapp] = useState(user.whatsapp);
  const [city, setCity] = useState(user.city);
  const [profileNotice, setProfileNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordNotice, setPasswordNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setWhatsapp(user.whatsapp);
    setCity(user.city);
  }, [user]);

  const inputCls =
    'mt-1.5 w-full rounded-[12px] border border-[#647c99]/75 bg-white px-4 py-3 text-sm font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none';

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setProfileNotice({ kind: 'error', text: 'Nama lengkap wajib diisi karena akan dicetak pada e-sertifikat.' });
      return;
    }
    if (!email.includes('@')) {
      setProfileNotice({ kind: 'error', text: 'Format alamat email belum valid.' });
      return;
    }
    onSaveProfile({ name, email, whatsapp, city });
    setProfileNotice({
      kind: 'ok',
      text: 'Profil diperbarui. Perubahan nama juga langsung diterapkan pada pratinjau e-sertifikat Anda.',
    });
  };

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentPassword.trim()) {
      setPasswordNotice({ kind: 'error', text: 'Masukkan kata sandi saat ini terlebih dahulu.' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordNotice({ kind: 'error', text: 'Kata sandi baru minimal 8 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordNotice({ kind: 'error', text: 'Konfirmasi kata sandi baru tidak cocok.' });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordNotice({
      kind: 'ok',
      text: 'Kata sandi terverifikasi pada mode simulasi. Perubahan kata sandi permanen aktif setelah backend Bun + Elysia.js terhubung.',
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        onSubmit={handleProfileSubmit}
        noValidate
        className="rounded-[20px] border border-[#042c60]/12 bg-white p-5 sm:p-6"
      >
        <h2 className="font-display text-xl text-[#042c60]">Data Diri {roleLabel}</h2>
        <p className="mt-1 text-sm text-[#47617f]">
          {roleLabel === 'Admin'
            ? 'Perbarui identitas dan kontak admin yang tampil pada akun portal Santri Pedia.'
            : 'Pastikan penulisan nama lengkap benar karena dipakai otomatis untuk e-sertifikat kelas.'}
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-bold text-[#042c60]">
              Nama Lengkap (untuk E-Sertifikat)
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap Anda"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-bold text-[#042c60]">
              Alamat Email
            </label>
            <input
              id="profile-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@domain.com"
              className={inputCls}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-wa" className="block text-sm font-bold text-[#042c60]">
                Nomor WhatsApp
              </label>
              <input
                id="profile-wa"
                type="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="profile-city" className="block text-sm font-bold text-[#042c60]">
                Kota / Domisili
              </label>
              <input
                id="profile-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Nama kota Anda"
                className={inputCls}
              />
            </div>
          </div>

          {profileNotice && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-start gap-2 rounded-[12px] px-4 py-3 text-xs font-bold ${
                profileNotice.kind === 'ok'
                  ? 'bg-[#dff7ec] text-[#0e603b]'
                  : 'bg-[#fee2e2] text-[#991b1b]'
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {profileNotice.kind === 'ok'
                  ? PortalIcons.checkCircle({ className: 'h-4 w-4' })
                  : PortalIcons.xCircle({ className: 'h-4 w-4' })}
              </span>
              <span>{profileNotice.text}</span>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#042c60] px-6 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
          >
            Simpan Perubahan Profil
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        noValidate
        className="rounded-[20px] border border-[#042c60]/12 bg-white p-5 sm:p-6"
      >
        <h2 className="font-display text-xl text-[#042c60]">Pengaturan Keamanan Akun</h2>
        <p className="mt-1 text-sm text-[#47617f]">
          Gunakan kata sandi minimal 8 karakter untuk menjaga akses rekaman kelas dan e-sertifikat Anda.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="pw-current" className="block text-sm font-bold text-[#042c60]">
              Kata Sandi Saat Ini
            </label>
            <input
              id="pw-current"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan kata sandi saat ini"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="pw-new" className="block text-sm font-bold text-[#042c60]">
              Kata Sandi Baru
            </label>
            <input
              id="pw-new"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="pw-confirm" className="block text-sm font-bold text-[#042c60]">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="pw-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className={inputCls}
            />
          </div>

          {passwordNotice && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-start gap-2 rounded-[12px] px-4 py-3 text-xs font-bold ${
                passwordNotice.kind === 'ok'
                  ? 'bg-[#dff7ec] text-[#0e603b]'
                  : 'bg-[#fee2e2] text-[#991b1b]'
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {passwordNotice.kind === 'ok'
                  ? PortalIcons.checkCircle({ className: 'h-4 w-4' })
                  : PortalIcons.xCircle({ className: 'h-4 w-4' })}
              </span>
              <span>{passwordNotice.text}</span>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#042c60] bg-white px-6 text-sm font-bold text-[#042c60] transition-colors hover:bg-[#042c60] hover:text-[#ffd83d]"
          >
            Perbarui Kata Sandi
          </button>
        </div>
      </form>
    </div>
  );
}
