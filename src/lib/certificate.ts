import type { IssuedCertificate } from '../types/portal';

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function generateCourseCode(courseTitle: string): string {
  const words = courseTitle
    .replace(/^kelas\s+/i, '')
    .replace(/^pelatihan\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return (words[0]?.slice(0, 2) || 'SP').toUpperCase();
}

export function generateCertificateNumber(courseTitle: string, sequence: number, date = new Date()): string {
  const code = generateCourseCode(courseTitle);
  const month = ROMAN_MONTHS[date.getMonth()] ?? 'I';
  const year = date.getFullYear();
  const seq = String(sequence).padStart(3, '0');
  return `SP/${code}/${month}/${year}/${seq}`;
}

export function formatIndonesianDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;

  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = next;
    }
  }

  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

// Render high-resolution A4 landscape canvas (1754x1240) matching Santri Pedia certificate style.
export async function renderCertificateCanvas(cert: IssuedCertificate): Promise<HTMLCanvasElement> {
  const width = 1754;
  const height = 1240;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D tidak tersedia pada browser ini.');

  ctx.fillStyle = '#fffdf4';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  ctx.strokeStyle = 'rgba(201, 162, 39, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(62, 62, width - 124, height - 124);

  // Corner brackets in Santri Pedia navy
  ctx.strokeStyle = '#042c60';
  ctx.lineWidth = 5;
  const corners: Array<[number, number, number, number]> = [
    [82, 82, 1, 1],
    [width - 82, 82, -1, 1],
    [82, height - 82, 1, -1],
    [width - 82, height - 82, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 48);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 48, cy);
    ctx.stroke();
  }

  const logo = await loadImage('/images/logo.png');
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, 168, 56, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logo, width / 2 - 56, 112, 112, 112);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#042c60';
  ctx.font = '700 28px Inter, system-ui, sans-serif';
  ctx.fillText('SANTRI PEDIA', width / 2, 266);

  ctx.fillStyle = '#47617f';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillText('MEDIA PEMBELAJARAN PESANTREN', width / 2, 298);

  ctx.fillStyle = '#042c60';
  ctx.font = '800 78px "Bricolage Grotesque", Inter, sans-serif';
  ctx.fillText('SERTIFIKAT', width / 2, 412);

  ctx.fillStyle = '#7a5908';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText(`Nomor: ${cert.certificateNumber}`, width / 2, 456);

  ctx.fillStyle = '#47617f';
  ctx.font = '500 24px Inter, system-ui, sans-serif';
  ctx.fillText('Diberikan kepada', width / 2, 540);

  ctx.fillStyle = '#042c60';
  ctx.font = '800 58px "Bricolage Grotesque", Inter, sans-serif';
  ctx.fillText(cert.participantName, width / 2, 622);

  const nameWidth = Math.min(920, Math.max(420, ctx.measureText(cert.participantName).width + 90));
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(width / 2 - nameWidth / 2, 646);
  ctx.lineTo(width / 2 + nameWidth / 2, 646);
  ctx.stroke();

  ctx.fillStyle = '#47617f';
  ctx.font = '500 26px Inter, system-ui, sans-serif';
  const summary = `Telah menyelesaikan seluruh materi video (${cert.totalVideos} materi) pada ${cert.courseTitle} di Santri Pedia dengan capaian 100%.`;
  drawWrappedText(ctx, summary, width / 2, 720, 1140, 40);

  // Footer left: date and signatory line
  ctx.textAlign = 'left';
  ctx.fillStyle = '#47617f';
  ctx.font = '500 22px Inter, system-ui, sans-serif';
  ctx.fillText(`${cert.city}, ${formatIndonesianDate(cert.issuedAt)}`, 160, 960);

  ctx.strokeStyle = 'rgba(4, 44, 96, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 1068);
  ctx.lineTo(520, 1068);
  ctx.stroke();

  ctx.fillStyle = '#042c60';
  ctx.font = '700 24px Inter, system-ui, sans-serif';
  ctx.fillText(cert.signatoryName, 160, 1104);

  ctx.fillStyle = '#47617f';
  ctx.font = '500 19px Inter, system-ui, sans-serif';
  ctx.fillText(cert.signatoryRole, 160, 1134);

  // Footer right: gold seal badge
  const sealX = width - 250;
  const sealY = 1020;

  ctx.fillStyle = '#b3543f';
  ctx.save();
  ctx.translate(sealX - 24, sealY + 78);
  ctx.rotate(0.24);
  ctx.fillRect(-16, -24, 32, 78);
  ctx.restore();

  ctx.fillStyle = '#042c60';
  ctx.save();
  ctx.translate(sealX + 24, sealY + 78);
  ctx.rotate(-0.24);
  ctx.fillRect(-16, -24, 32, 78);
  ctx.restore();

  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(sealX, sealY, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fffdf4';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.arc(sealX, sealY, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px Inter, system-ui, sans-serif';
  ctx.fillText('SANTRI', sealX, sealY - 4);
  ctx.fillText('PEDIA', sealX, sealY + 20);

  return canvas;
}

export async function downloadCertificatePng(cert: IssuedCertificate): Promise<void> {
  const canvas = await renderCertificateCanvas(cert);
  const safeName = cert.certificateNumber.replace(/[^a-zA-Z0-9_-]+/g, '-');
  const link = document.createElement('a');
  link.download = `Sertifikat-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function printCertificatePdf(cert: IssuedCertificate): boolean {
  const win = window.open('', '_blank', 'width=1120,height=794');
  if (!win) return false;

  const formattedDate = formatIndonesianDate(cert.issuedAt);
  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Sertifikat ${escapeHtml(cert.certificateNumber)} - Santri Pedia</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800&family=Inter:wght@400;500;600;700&display=swap');
    @page { size: A4 landscape; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body { margin: 0; padding: 0; width: 297mm; height: 210mm; background: #fffdf4; font-family: Inter, system-ui, sans-serif; color: #042c60; }
    .sheet { position: relative; width: 297mm; height: 210mm; padding: 11mm; background: #fffdf4; }
    .outer { width: 100%; height: 100%; border: 3px solid #c9a227; padding: 4.5mm; }
    .inner { position: relative; width: 100%; height: 100%; border: 1.5px solid rgba(201,162,39,.75); padding: 12mm 22mm; display: flex; flex-direction: column; align-items: center; text-align: center; }
    .corner { position: absolute; width: 12mm; height: 12mm; border-color: #042c60; border-style: solid; }
    .tl { top: 4mm; left: 4mm; border-width: 2px 0 0 2px; }
    .tr { top: 4mm; right: 4mm; border-width: 2px 2px 0 0; }
    .bl { bottom: 4mm; left: 4mm; border-width: 0 0 2px 2px; }
    .br { bottom: 4mm; right: 4mm; border-width: 0 2px 2px 0; }
    .logo { width: 19mm; height: 19mm; border-radius: 9999px; object-fit: cover; }
    .brand { margin: 3mm 0 0; font-size: 13pt; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; }
    .subbrand { margin: 1mm 0 0; font-size: 9pt; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #47617f; }
    .title { margin: 7mm 0 0; font-family: "Bricolage Grotesque", Inter, sans-serif; font-size: 38pt; font-weight: 800; letter-spacing: .12em; line-height: 1; }
    .number { margin: 2.5mm 0 0; font-size: 10.5pt; font-weight: 600; color: #7a5908; }
    .given { margin: 8mm 0 0; font-size: 11pt; color: #47617f; }
    .name { margin: 2.5mm 0 0; padding: 0 12mm 2mm; border-bottom: 2px solid #c9a227; font-family: "Bricolage Grotesque", Inter, sans-serif; font-size: 26pt; font-weight: 800; }
    .desc { margin: 5mm auto 0; max-width: 185mm; font-size: 12pt; line-height: 1.6; color: #47617f; }
    .desc strong { color: #042c60; }
    .footer { margin-top: auto; width: 100%; display: flex; justify-content: space-between; align-items: flex-end; text-align: left; }
    .sig-date { font-size: 10.5pt; color: #47617f; margin: 0 0 14mm; }
    .sig-line { width: 64mm; border-top: 1.5px solid rgba(4,44,96,.35); padding-top: 2mm; }
    .sig-name { margin: 0; font-size: 11pt; font-weight: 700; color: #042c60; }
    .sig-role { margin: 1mm 0 0; font-size: 9.5pt; color: #47617f; }
    .seal { position: relative; width: 25mm; height: 25mm; border-radius: 9999px; background: #c9a227; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; font-size: 8.5pt; letter-spacing: .08em; text-transform: uppercase; text-align: center; }
    .seal::after { content: ""; position: absolute; inset: 2mm; border-radius: 9999px; border: 1.5px dashed #fffdf4; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="outer">
      <div class="inner">
        <span class="corner tl"></span><span class="corner tr"></span>
        <span class="corner bl"></span><span class="corner br"></span>
        <img src="${window.location.origin}/images/logo.png" alt="Logo Santri Pedia" class="logo" />
        <p class="brand">Santri Pedia</p>
        <p class="subbrand">Media Pembelajaran Pesantren</p>
        <h1 class="title">SERTIFIKAT</h1>
        <p class="number">Nomor: ${escapeHtml(cert.certificateNumber)}</p>
        <p class="given">Diberikan kepada</p>
        <p class="name">${escapeHtml(cert.participantName)}</p>
        <p class="desc">Telah menyelesaikan seluruh materi video (${cert.totalVideos} materi) pada <strong>${escapeHtml(cert.courseTitle)}</strong> di Santri Pedia dengan capaian <strong>100%</strong>.</p>
        <div class="footer">
          <div>
            <p class="sig-date">${escapeHtml(cert.city)}, ${escapeHtml(formattedDate)}</p>
            <div class="sig-line">
              <p class="sig-name">${escapeHtml(cert.signatoryName)}</p>
              <p class="sig-role">${escapeHtml(cert.signatoryRole)}</p>
            </div>
          </div>
          <div class="seal">Santri<br />Pedia</div>
        </div>
      </div>
    </div>
  </div>
  <script>
    window.addEventListener('load', () => {
      setTimeout(() => { window.print(); }, 250);
    });
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
