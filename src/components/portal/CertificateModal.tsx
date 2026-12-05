import { useEffect, useRef, useState } from 'react';
import { downloadCertificatePng, formatIndonesianDate, printCertificatePdf } from '../../lib/certificate';
import type { IssuedCertificate } from '../../types/portal';
import { PortalIcons } from './PortalIcons';

interface CertificateModalProps {
  certificate: IssuedCertificate | null;
  onClose: () => void;
}

export default function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!certificate) return;
    setFeedback(null);
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const handlePng = async () => {
    setDownloading(true);
    setFeedback(null);
    try {
      await downloadCertificatePng(certificate);
      setFeedback('File sertifikat PNG berhasil diunduh.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Gagal membuat file PNG sertifikat.');
    } finally {
      setDownloading(false);
    }
  };

  const handlePdf = () => {
    setFeedback(null);
    const opened = printCertificatePdf(certificate);
    if (!opened) {
      setFeedback('Pop-up diblokir browser. Izinkan pop-up untuk mencetak atau menyimpan PDF.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
    >
      <button
        type="button"
        aria-label="Tutup pratinjau sertifikat"
        onClick={onClose}
        className="fixed inset-0 bg-[#042c60]/55"
      />
      <div className="relative z-10 max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-[24px] border border-[#042c60]/15 bg-white p-4 shadow-2xl sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#042c60]/18 pb-4">
          <div>
            <h2 id="cert-modal-title" className="font-display text-xl text-[#042c60] sm:text-2xl">
              Pratinjau E-Sertifikat
            </h2>
            <p className="text-xs font-medium text-[#47617f] sm:text-sm">
              Nomor {certificate.certificateNumber} · Terbit {formatIndonesianDate(certificate.issuedAt)}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup modal sertifikat"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#7a92ad]/60 text-[#042c60] hover:bg-[#edf5ff]"
          >
            {PortalIcons.close({ className: 'h-5 w-5' })}
          </button>
        </div>

        <div className="mt-5 overflow-hidden rounded-[12px] bg-[#fffdf4] p-2.5 shadow-[inset_0_0_0_2px_#c9a227] sm:p-4">
          <div className="relative border border-[#c9a227]/75 px-4 py-6 text-center sm:px-10 sm:py-9">
            <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-5 w-5 border-l-2 border-t-2 border-[#042c60]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-5 w-5 border-r-2 border-t-2 border-[#042c60]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-[#042c60]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-[#042c60]/60" />

            <img
              src="/images/logo.png"
              alt="Logo Santri Pedia"
              width="56"
              height="56"
              className="mx-auto h-14 w-14 rounded-full object-cover"
            />
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-[#042c60]">Santri Pedia</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#47617f]">
              Media Pembelajaran Pesantren
            </p>
            <p className="font-display mt-4 text-[30px] tracking-[0.12em] text-[#042c60] sm:text-[42px]">
              SERTIFIKAT
            </p>
            <p className="mt-1 text-xs font-semibold text-[#7a5908]">Nomor: {certificate.certificateNumber}</p>

            <p className="mt-5 text-xs font-medium text-[#47617f] sm:text-sm">Diberikan kepada</p>
            <p className="font-display mx-auto mt-1 w-fit border-b-2 border-[#c9a227] px-5 pb-1.5 text-[24px] text-[#042c60] sm:text-[32px]">
              {certificate.participantName}
            </p>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#47617f]">
              Telah menyelesaikan seluruh materi video ({certificate.totalVideos} materi) pada{' '}
              <strong className="text-[#042c60]">{certificate.courseTitle}</strong> di Santri Pedia dengan capaian{' '}
              <strong className="text-[#042c60]">100%</strong>.
            </p>

            <div className="mt-8 flex flex-col items-start justify-between gap-6 text-left sm:flex-row sm:items-end">
              <div className="text-xs font-medium leading-relaxed text-[#47617f]">
                <p>
                  {certificate.city}, {formatIndonesianDate(certificate.issuedAt)}
                </p>
                <div className="mt-8 w-52 border-t border-[#042c60]/35 pt-1.5">
                  <p className="font-bold text-[#042c60]">{certificate.signatoryName}</p>
                  <p className="text-[11px] text-[#47617f]">{certificate.signatoryRole}</p>
                </div>
              </div>
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center self-end">
                <span aria-hidden="true" className="absolute -bottom-3 left-1/2 h-5 w-2.5 -translate-x-[14px] rotate-[16deg] bg-[#b3543f]" />
                <span aria-hidden="true" className="absolute -bottom-3 left-1/2 h-5 w-2.5 translate-x-[4px] rotate-[-16deg] bg-[#042c60]" />
                <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#c9a227]" />
                <span aria-hidden="true" className="absolute inset-[5px] rounded-full border-2 border-dashed border-[#fffdf4]/90" />
                <span className="relative text-center text-[8px] font-bold uppercase leading-tight tracking-wider text-white">
                  Santri
                  <br />
                  Pedia
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div aria-live="polite" className="text-xs font-semibold text-[#0e603b]">
            {feedback}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handlePdf}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#042c60] bg-white px-5 text-sm font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
            >
              {PortalIcons.printer({ className: 'h-4 w-4' })}
              <span>Cetak / Simpan PDF (A4)</span>
            </button>
            <button
              type="button"
              onClick={handlePng}
              disabled={downloading}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#042c60] px-6 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244] disabled:opacity-60"
            >
              {PortalIcons.download({ className: 'h-4 w-4' })}
              <span>{downloading ? 'Menyiapkan PNG...' : 'Unduh Sertifikat PNG'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
