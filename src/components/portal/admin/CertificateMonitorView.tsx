import { useEffect, useState, type FormEvent } from 'react';
import { downloadCertificatePng, formatIndonesianDate, printCertificatePdf } from '../../../lib/certificate';
import type { CertificateSettings, IssuedCertificate, PortalStoreState } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface CertificateMonitorViewProps {
  state: PortalStoreState;
  onPreview: (cert: IssuedCertificate) => void;
  onUpdateSettings: (settings: CertificateSettings) => void;
}

export default function CertificateMonitorView({
  state,
  onPreview,
  onUpdateSettings,
}: CertificateMonitorViewProps) {
  const [query, setQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');

  const [signatoryName, setSignatoryName] = useState(state.certificateSettings.signatoryName);
  const [signatoryRole, setSignatoryRole] = useState(state.certificateSettings.signatoryRole);
  const [city, setCity] = useState(state.certificateSettings.city);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setSignatoryName(state.certificateSettings.signatoryName);
    setSignatoryRole(state.certificateSettings.signatoryRole);
    setCity(state.certificateSettings.city);
  }, [state.certificateSettings]);

  const filtered = state.certificates.filter((cert) => {
    if (courseFilter !== 'all' && cert.courseId !== courseFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      cert.participantName.toLowerCase().includes(q) ||
      cert.courseTitle.toLowerCase().includes(q) ||
      cert.certificateNumber.toLowerCase().includes(q)
    );
  });

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    onUpdateSettings({ signatoryName, signatoryRole, city });
    setSavedNotice('Pengaturan penandatangan diperbarui dan diterapkan ke seluruh sertifikat.');
  };

  const inputCls =
    'mt-1 w-full rounded-[12px] border border-[#647c99]/75 bg-white px-3.5 py-2.5 text-sm font-medium text-[#042c60] focus:border-[#042c60] focus:outline-none';

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveSettings}
        className="rounded-[20px] border border-[#042c60]/12 bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#042c60]">Pengaturan Penandatangan Sertifikat</h2>
            <p className="text-xs font-medium text-[#47617f]">
              Ganti placeholder nama tutor dan kota agar langsung tercantum pada e-sertifikat otomatis peserta.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="cert-signatory-name" className="block text-xs font-bold text-[#042c60]">
              Nama Penandatangan
            </label>
            <input
              id="cert-signatory-name"
              type="text"
              value={signatoryName}
              onChange={(e) => setSignatoryName(e.target.value)}
              placeholder="Nama tutor atau pengasuh"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="cert-signatory-role" className="block text-xs font-bold text-[#042c60]">
              Jabatan
            </label>
            <input
              id="cert-signatory-role"
              type="text"
              value={signatoryRole}
              onChange={(e) => setSignatoryRole(e.target.value)}
              placeholder="Tutor Santri Pedia"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="cert-city" className="block text-xs font-bold text-[#042c60]">
              Kota Penerbitan
            </label>
            <input
              id="cert-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Contoh: Majalengka"
              className={inputCls}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div aria-live="polite" className="text-xs font-bold text-[#0e603b]">
            {savedNotice}
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#042c60] px-5 text-xs font-bold text-[#ffd83d] hover:bg-[#032244]"
          >
            Simpan Data Penandatangan
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#47617f]">
            {PortalIcons.search({ className: 'h-4 w-4' })}
          </span>
          <label htmlFor="cert-search" className="sr-only">
            Cari sertifikat
          </label>
          <input
            id="cert-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor sertifikat atau nama peserta..."
            className="min-h-[44px] w-full rounded-full border border-[#647c99]/75 bg-white pl-10 pr-4 text-sm font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="cert-course-filter" className="text-xs font-bold text-[#47617f]">
            Filter kelas:
          </label>
          <select
            id="cert-course-filter"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="min-h-[44px] rounded-full border border-[#647c99]/75 bg-white px-4 text-xs font-bold text-[#042c60]"
          >
            <option value="all">Semua Kelas</option>
            {state.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-[#042c60]/25 bg-white p-8 text-center">
          <p className="text-base font-bold text-[#042c60]">
            {state.certificates.length === 0
              ? 'Belum ada sertifikat peserta yang terbit'
              : 'Tidak ada sertifikat yang cocok dengan filter'}
          </p>
          <p className="mt-1 text-sm text-[#47617f]">
            Sertifikat diterbitkan otomatis ketika peserta menyelesaikan 100% video dalam kelasnya.
          </p>
        </div>
      ) : (
        <div className={`grid gap-4 md:grid-cols-2 ${filtered.length >= 3 ? '2xl:grid-cols-3' : ''}`}>
          {filtered.map((cert) => (
            <article
              key={cert.id}
              className="flex flex-col justify-between rounded-[20px] border border-[#c9a227]/55 bg-[#fffdf4] p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff7ec] px-3 py-1 text-xs font-bold text-[#0e603b]">
                    {PortalIcons.award({ className: 'h-3.5 w-3.5' })}
                    <span>Terbit</span>
                  </span>
                  <span className="text-xs font-bold text-[#7a5908]">{cert.certificateNumber}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-[#042c60]">{cert.participantName}</h3>
                <p className="mt-0.5 text-sm font-semibold text-[#0b5e8a]">{cert.courseTitle}</p>
                <p className="mt-1 text-xs font-medium text-[#47617f]">
                  Terbit {formatIndonesianDate(cert.issuedAt)} · {cert.totalVideos} materi tuntas
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-dashed border-[#c9a227]/45 pt-4">
                <button
                  type="button"
                  onClick={() => onPreview(cert)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#042c60]/30 bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                >
                  {PortalIcons.eye({ className: 'h-4 w-4' })}
                  <span>Pratinjau</span>
                </button>
                <button
                  type="button"
                  onClick={() => void downloadCertificatePng(cert)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#042c60] px-4 text-xs font-bold text-[#ffd83d] hover:bg-[#032244]"
                >
                  {PortalIcons.download({ className: 'h-4 w-4' })}
                  <span>Unduh PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => printCertificatePdf(cert)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#042c60] bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                >
                  {PortalIcons.printer({ className: 'h-4 w-4' })}
                  <span>Cetak PDF</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
