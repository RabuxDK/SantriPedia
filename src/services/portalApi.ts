import {
  createInitialPortalState,
  DEMO_ADMIN_ID,
  DEMO_STUDENT_ID,
  PORTAL_DATA_VERSION,
  PORTAL_SESSION_KEY,
  PORTAL_STORAGE_KEY,
} from '../data/portalSeed';
import { generateCertificateNumber } from '../lib/certificate';
import { parseYouTubeUrl } from '../lib/youtube';
import type {
  AdminSummaryMetrics,
  BannerInput,
  CertificateSettings,
  CourseInput,
  EnrollmentRecord,
  IssuedCertificate,
  PaymentMethod,
  PortalCourse,
  PortalRole,
  PortalSession,
  PortalStoreState,
  PortalTransaction,
  PortalUser,
  ProfileUpdateInput,
  PromoBanner,
  TransactionStatus,
} from '../types/portal';

const STORE_EVENT = 'santripedia:portal-updated';

// When migrating to Bun + Elysia.js + PostgreSQL, replace LocalPortalStore calls
// with fetch requests against import.meta.env.PUBLIC_PORTAL_API_URL using the same return types.
function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `kelas-${Date.now()}`;
}

function readState(): PortalStoreState {
  if (!isBrowser()) return createInitialPortalState();
  try {
    const raw = window.localStorage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) {
      const seed = createInitialPortalState();
      window.localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<PortalStoreState>;
    if (!parsed || parsed.version !== PORTAL_DATA_VERSION || !Array.isArray(parsed.courses)) {
      const seed = createInitialPortalState();
      window.localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    if (!Array.isArray(parsed.banners)) {
      const seed = createInitialPortalState();
      const migrated = { ...parsed, banners: seed.banners } as PortalStoreState;
      window.localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
    return parsed as PortalStoreState;
  } catch {
    return createInitialPortalState();
  }
}

function writeState(next: PortalStoreState): PortalStoreState {
  if (isBrowser()) {
    window.localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(STORE_EVENT));
  }
  return next;
}

export function subscribePortalStore(onChange: () => void): () => void {
  if (!isBrowser()) return () => {};
  const handleStorage = (e: StorageEvent) => {
    if (e.key === PORTAL_STORAGE_KEY || e.key === PORTAL_SESSION_KEY) onChange();
  };
  const handleCustom = () => onChange();
  window.addEventListener('storage', handleStorage);
  window.addEventListener(STORE_EVENT, handleCustom);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(STORE_EVENT, handleCustom);
  };
}

export function getSession(): PortalSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(PORTAL_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PortalSession;
    return parsed?.userId && parsed?.role ? parsed : null;
  } catch {
    return null;
  }
}

function saveSession(session: PortalSession | null): void {
  if (!isBrowser()) return;
  if (session) {
    window.localStorage.setItem(PORTAL_SESSION_KEY, JSON.stringify(session));
  } else {
    window.localStorage.removeItem(PORTAL_SESSION_KEY);
  }
  window.dispatchEvent(new CustomEvent(STORE_EVENT));
}

export function getPortalState(): PortalStoreState {
  return readState();
}

export function resetPortalDemoData(): PortalStoreState {
  const fresh = createInitialPortalState();
  return writeState(fresh);
}

export function signInPlaceholder(role: PortalRole): PortalSession {
  const state = readState();
  const targetId = role === 'admin' ? DEMO_ADMIN_ID : DEMO_STUDENT_ID;
  const user = state.users.find((u) => u.id === targetId) ?? state.users.find((u) => u.role === role);
  const session: PortalSession = {
    userId: user?.id ?? targetId,
    role,
    signedInAt: new Date().toISOString(),
    isPlaceholder: true,
  };
  saveSession(session);
  return session;
}

export function signInWithCredentials(identifier: string, password: string): { ok: true; session: PortalSession } | { ok: false; error: string } {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId) return { ok: false, error: 'Masukkan email atau nomor WhatsApp Anda.' };
  if (password.trim().length < 4) return { ok: false, error: 'Kata sandi minimal 4 karakter pada mode simulasi ini.' };

  const state = readState();
  const normalizedPhone = cleanId.replace(/\D/g, '');
  const matched = state.users.find(
    (u) =>
      u.email.toLowerCase() === cleanId ||
      (normalizedPhone.length >= 8 && u.whatsapp.replace(/\D/g, '') === normalizedPhone),
  );

  if (!matched) {
    return {
      ok: false,
      error: 'Akun tidak ditemukan pada data simulasi. Gunakan tombol Akses Cepat Peserta atau Admin di bawah.',
    };
  }

  const session: PortalSession = {
    userId: matched.id,
    role: matched.role,
    signedInAt: new Date().toISOString(),
    isPlaceholder: true,
  };
  saveSession(session);
  return { ok: true, session };
}

export function signOutPortal(): void {
  saveSession(null);
}

export function getCourseProgress(course: PortalCourse, enrollment: EnrollmentRecord | undefined): {
  watchedCount: number;
  totalCount: number;
  percent: number;
} {
  const totalCount = course.videos.length;
  if (!enrollment || totalCount === 0) {
    return { watchedCount: 0, totalCount, percent: 0 };
  }
  const validIds = new Set(course.videos.map((v) => v.id));
  const watchedCount = enrollment.watchedVideoIds.filter((id) => validIds.has(id)).length;
  const percent = Math.round((watchedCount / totalCount) * 100);
  return { watchedCount, totalCount, percent };
}

export function hasPaidCourseAccess(state: PortalStoreState, userId: string, courseId: string): boolean {
  const enrollment = state.enrollments.find((e) => e.userId === userId && e.courseId === courseId);
  if (!enrollment) return false;
  if (!enrollment.transactionId) return true;
  const trx = state.transactions.find((t) => t.id === enrollment.transactionId);
  return trx ? trx.status === 'paid' : true;
}

function maybeIssueCertificate(
  state: PortalStoreState,
  userId: string,
  course: PortalCourse,
  enrollment: EnrollmentRecord,
): { state: PortalStoreState; newlyIssued: IssuedCertificate | null } {
  const progress = getCourseProgress(course, enrollment);
  if (progress.totalCount === 0 || progress.percent < 100) {
    return { state, newlyIssued: null };
  }

  const existing = state.certificates.find((c) => c.userId === userId && c.courseId === course.id);
  if (existing) {
    return { state, newlyIssued: null };
  }

  const user = state.users.find((u) => u.id === userId);
  if (!user) return { state, newlyIssued: null };

  const now = new Date();
  const cert: IssuedCertificate = {
    id: createId('cert'),
    certificateNumber: generateCertificateNumber(course.title, state.certificates.length + 1, now),
    userId,
    courseId: course.id,
    participantName: user.name,
    courseTitle: course.title,
    totalVideos: course.videos.length,
    issuedAt: now.toISOString(),
    signatoryName: state.certificateSettings.signatoryName,
    signatoryRole: state.certificateSettings.signatoryRole,
    city: state.certificateSettings.city,
  };

  const nextEnrollments = state.enrollments.map((e) =>
    e.id === enrollment.id ? { ...e, completedAt: e.completedAt ?? now.toISOString() } : e,
  );

  return {
    state: {
      ...state,
      enrollments: nextEnrollments,
      certificates: [cert, ...state.certificates],
    },
    newlyIssued: cert,
  };
}

export function toggleVideoWatched(
  userId: string,
  courseId: string,
  videoId: string,
  forceWatched?: boolean,
): { state: PortalStoreState; newlyIssued: IssuedCertificate | null } {
  const current = readState();
  if (!hasPaidCourseAccess(current, userId, courseId)) {
    return { state: current, newlyIssued: null };
  }
  const course = current.courses.find((c) => c.id === courseId);
  const enrollment = current.enrollments.find((e) => e.userId === userId && e.courseId === courseId);
  if (!course || !enrollment) return { state: current, newlyIssued: null };

  const exists = enrollment.watchedVideoIds.includes(videoId);
  const shouldBeWatched = forceWatched ?? !exists;
  const watchedVideoIds = shouldBeWatched
    ? Array.from(new Set([...enrollment.watchedVideoIds, videoId]))
    : enrollment.watchedVideoIds.filter((id) => id !== videoId);

  const updatedEnrollment: EnrollmentRecord = {
    ...enrollment,
    watchedVideoIds,
    lastWatchedVideoId: videoId,
    completedAt: watchedVideoIds.length === course.videos.length ? enrollment.completedAt ?? new Date().toISOString() : null,
  };

  let next: PortalStoreState = {
    ...current,
    enrollments: current.enrollments.map((e) => (e.id === enrollment.id ? updatedEnrollment : e)),
  };

  const certResult = maybeIssueCertificate(next, userId, course, updatedEnrollment);
  next = writeState(certResult.state);
  return { state: next, newlyIssued: certResult.newlyIssued };
}

export function updateStudentProfile(userId: string, input: ProfileUpdateInput): PortalStoreState {
  const current = readState();
  const cleanName = input.name.trim();
  const nextUsers: PortalUser[] = current.users.map((u) =>
    u.id === userId
      ? {
          ...u,
          name: cleanName || u.name,
          email: input.email.trim() || u.email,
          whatsapp: input.whatsapp.trim() || u.whatsapp,
          city: input.city.trim(),
        }
      : u,
  );

  // Keep participant name synchronized on certificates rendered for this user.
  const nextCerts = current.certificates.map((c) =>
    c.userId === userId && cleanName ? { ...c, participantName: cleanName } : c,
  );

  return writeState({ ...current, users: nextUsers, certificates: nextCerts });
}

export function createCheckoutTransaction(
  userId: string,
  courseId: string,
  paymentMethod: PaymentMethod,
  initialStatus: TransactionStatus = 'pending',
): { state: PortalStoreState; transaction: PortalTransaction | null } {
  const current = readState();
  const course = current.courses.find((c) => c.id === courseId);
  if (!course) return { state: current, transaction: null };

  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const seq = String(current.transactions.length + 1).padStart(3, '0');
  const trx: PortalTransaction = {
    id: createId('trx'),
    invoiceCode: `INV-SP-${stamp}-${seq}`,
    userId,
    courseId,
    amount: course.price,
    status: initialStatus,
    gatewayProvider: 'Simulasi Payment Gateway',
    paymentMethod,
    gatewayRef: `PG-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: now.toISOString(),
    paidAt: initialStatus === 'paid' ? now.toISOString() : null,
  };

  let nextEnrollments = current.enrollments;
  if (initialStatus === 'paid') {
    const alreadyEnrolled = current.enrollments.some((e) => e.userId === userId && e.courseId === courseId);
    if (!alreadyEnrolled) {
      nextEnrollments = [
        ...current.enrollments,
        {
          id: createId('enr'),
          userId,
          courseId,
          transactionId: trx.id,
          unlockedAt: now.toISOString(),
          watchedVideoIds: [],
          lastWatchedVideoId: null,
          completedAt: null,
        },
      ];
    }
  }

  const next = writeState({
    ...current,
    transactions: [trx, ...current.transactions],
    enrollments: nextEnrollments,
  });

  return { state: next, transaction: trx };
}

export function createBatchCheckoutTransactions(
  userId: string,
  courseIds: string[],
  paymentMethod: PaymentMethod,
  initialStatus: TransactionStatus = 'pending',
): { state: PortalStoreState; transactions: PortalTransaction[] } {
  const uniqueIds = Array.from(new Set(courseIds));
  let latestState = readState();
  const created: PortalTransaction[] = [];

  for (const courseId of uniqueIds) {
    if (hasPaidCourseAccess(latestState, userId, courseId)) continue;
    const res = createCheckoutTransaction(userId, courseId, paymentMethod, initialStatus);
    latestState = res.state;
    if (res.transaction) created.push(res.transaction);
  }

  return { state: latestState, transactions: created };
}

export function updateTransactionStatus(transactionId: string, status: TransactionStatus): PortalStoreState {
  const current = readState();
  const target = current.transactions.find((t) => t.id === transactionId);
  if (!target) return current;

  const nowIso = new Date().toISOString();
  const nextTransactions = current.transactions.map((t) =>
    t.id === transactionId
      ? { ...t, status, paidAt: status === 'paid' ? t.paidAt ?? nowIso : null }
      : t,
  );

  let nextEnrollments = [...current.enrollments];
  const existingIdx = nextEnrollments.findIndex(
    (e) => e.userId === target.userId && e.courseId === target.courseId,
  );

  if (status === 'paid') {
    if (existingIdx === -1) {
      nextEnrollments.push({
        id: createId('enr'),
        userId: target.userId,
        courseId: target.courseId,
        transactionId: target.id,
        unlockedAt: nowIso,
        watchedVideoIds: [],
        lastWatchedVideoId: null,
        completedAt: null,
      });
    } else {
      nextEnrollments[existingIdx] = {
        ...nextEnrollments[existingIdx],
        transactionId: target.id,
      };
    }
  } else if (existingIdx !== -1 && nextEnrollments[existingIdx].transactionId === target.id) {
    const hasOtherPaid = nextTransactions.some(
      (t) => t.id !== target.id && t.userId === target.userId && t.courseId === target.courseId && t.status === 'paid',
    );
    if (!hasOtherPaid) {
      nextEnrollments = nextEnrollments.filter((_, idx) => idx !== existingIdx);
    }
  }

  return writeState({
    ...current,
    transactions: nextTransactions,
    enrollments: nextEnrollments,
  });
}

export function grantCourseAccessManually(userId: string, courseId: string): PortalStoreState {
  const current = readState();
  if (hasPaidCourseAccess(current, userId, courseId)) return current;
  return createCheckoutTransaction(userId, courseId, 'Transfer Bank', 'paid').state;
}

// Cabut akses: hapus enrollment (progres ikut hilang). Riwayat transaksi & sertifikat tetap sebagai arsip.
export function revokeCourseAccess(userId: string, courseId: string): PortalStoreState {
  const current = readState();
  return writeState({
    ...current,
    enrollments: current.enrollments.filter((e) => !(e.userId === userId && e.courseId === courseId)),
  });
}

// Hapus akun peserta beserta akses kelasnya. Transaksi & sertifikat disimpan sebagai arsip keuangan/penerbitan.
export function deleteStudent(userId: string): PortalStoreState {
  const current = readState();
  const target = current.users.find((u) => u.id === userId);
  if (!target || target.role !== 'student') return current;
  return writeState({
    ...current,
    users: current.users.filter((u) => u.id !== userId),
    enrollments: current.enrollments.filter((e) => e.userId !== userId),
  });
}

export function createCourse(input: CourseInput): PortalStoreState {
  const current = readState();
  const nowIso = new Date().toISOString();
  const baseSlug = slugify(input.title);
  const slugTaken = current.courses.some((c) => c.slug === baseSlug);
  const videos = input.videos
    .filter((v) => v.title.trim() !== '')
    .map((v, idx) => {
      const parsed = parseYouTubeUrl(v.youtubeUrl);
      return {
        id: v.id || createId('vid'),
        title: v.title.trim(),
        youtubeUrl: v.youtubeUrl.trim(),
        youtubeId: parsed.videoId,
        durationLabel: v.durationLabel.trim() || '10:00',
        description: v.description?.trim() ?? '',
        section: v.section?.trim() ?? '',
        description: v.description?.trim() || '',
        section: v.section?.trim() || '',
        isQuiz: Boolean(v.isQuiz),
        shuffleQuestions: Boolean(v.shuffleQuestions),
        shuffleOptions: Boolean(v.shuffleOptions),
        quizQuestions: v.isQuiz ? (v.quizQuestions ?? []) : [],
        order: idx + 1,
      };
    });

  const course: PortalCourse = {
    id: createId('crs'),
    slug: slugTaken ? `${baseSlug}-${Date.now().toString(36).slice(-3)}` : baseSlug,
    title: input.title.trim(),
    category: input.category.trim() || 'Bahasa Arab',
    level: input.level.trim() || 'Semua Tingkat',
    format: input.format,
    price: Math.max(0, Math.round(Number(input.price) || 0)),
    schedule: input.schedule.trim() || 'Akses rekaman kapan saja',
    description: input.description.trim(),
    youtubePlaylistUrl: input.youtubePlaylistUrl.trim(),
    introTitle: input.introTitle?.trim() || '',
    coverImage: input.coverImage.trim() || '/images/kelas-nahwu.jpg',
    status: input.status,
    videos,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return writeState({
    ...current,
    courses: [course, ...current.courses],
  });
}

export function updateCourse(courseId: string, input: CourseInput): PortalStoreState {
  const current = readState();
  const nowIso = new Date().toISOString();
  const videos = input.videos
    .filter((v) => v.title.trim() !== '')
    .map((v, idx) => {
      const parsed = parseYouTubeUrl(v.youtubeUrl);
      return {
        id: v.id || createId('vid'),
        title: v.title.trim(),
        youtubeUrl: v.youtubeUrl.trim(),
        youtubeId: parsed.videoId,
        durationLabel: v.durationLabel.trim() || '10:00',
        description: v.description?.trim() ?? '',
        section: v.section?.trim() ?? '',
        description: v.description?.trim() || '',
        section: v.section?.trim() || '',
        isQuiz: Boolean(v.isQuiz),
        shuffleQuestions: Boolean(v.shuffleQuestions),
        shuffleOptions: Boolean(v.shuffleOptions),
        quizQuestions: v.isQuiz ? (v.quizQuestions ?? []) : [],
        order: idx + 1,
      };
    });

  const nextCourses = current.courses.map((c) =>
    c.id === courseId
      ? {
          ...c,
          title: input.title.trim(),
          category: input.category.trim() || c.category,
          level: input.level.trim() || c.level,
          format: input.format,
          price: Math.max(0, Math.round(Number(input.price) || 0)),
          schedule: input.schedule.trim() || c.schedule,
          description: input.description.trim(),
          youtubePlaylistUrl: input.youtubePlaylistUrl.trim(),
    introTitle: input.introTitle?.trim() || '',
          coverImage: input.coverImage.trim() || c.coverImage,
          status: input.status,
          videos,
          updatedAt: nowIso,
        }
      : c,
  );

  return writeState({ ...current, courses: nextCourses });
}

export function deleteCourse(courseId: string): PortalStoreState {
  const current = readState();
  return writeState({
    ...current,
    courses: current.courses.filter((c) => c.id !== courseId),
    enrollments: current.enrollments.filter((e) => e.courseId !== courseId),
  });
}

export function createBanner(input: BannerInput): PortalStoreState {
  const current = readState();
  const nowIso = new Date().toISOString();
  const maxOrder = current.banners.reduce((max, b) => Math.max(max, b.order), 0);
  const banner: PromoBanner = {
    id: createId('bnr'),
    title: input.title.trim() || 'Banner Promo',
    imageUrl: input.imageUrl.trim() || '/images/kelas-nahwu.jpg',
    targetType: input.targetType,
    targetCourseId: input.targetType === 'course' ? input.targetCourseId : null,
    externalUrl: input.targetType === 'external' ? input.externalUrl.trim() : '',
    active: input.active,
    order: maxOrder + 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  return writeState({
    ...current,
    banners: [...current.banners, banner],
  });
}

export function updateBanner(bannerId: string, input: BannerInput): PortalStoreState {
  const current = readState();
  const nowIso = new Date().toISOString();
  const nextBanners = current.banners.map((b) =>
    b.id === bannerId
      ? {
          ...b,
          title: input.title.trim() || b.title,
          imageUrl: input.imageUrl.trim() || b.imageUrl,
          targetType: input.targetType,
          targetCourseId: input.targetType === 'course' ? input.targetCourseId : null,
          externalUrl: input.targetType === 'external' ? input.externalUrl.trim() : '',
          active: input.active,
          updatedAt: nowIso,
        }
      : b,
  );
  return writeState({ ...current, banners: nextBanners });
}

export function deleteBanner(bannerId: string): PortalStoreState {
  const current = readState();
  const remaining = current.banners
    .filter((b) => b.id !== bannerId)
    .sort((a, b) => a.order - b.order)
    .map((b, idx) => ({ ...b, order: idx + 1 }));
  return writeState({ ...current, banners: remaining });
}

export function reorderBanner(bannerId: string, direction: 'up' | 'down'): PortalStoreState {
  const current = readState();
  const sorted = [...current.banners].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((b) => b.id === bannerId);
  if (idx === -1) return current;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= sorted.length) return current;
  const copy = [...sorted];
  [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
  const normalized = copy.map((b, i) => ({ ...b, order: i + 1 }));
  return writeState({ ...current, banners: normalized });
}

export function updateCertificateSettings(settings: CertificateSettings): PortalStoreState {
  const current = readState();
  const clean: CertificateSettings = {
    signatoryName: settings.signatoryName.trim() || '[NAMA TUTOR]',
    signatoryRole: settings.signatoryRole.trim() || 'Tutor Santri Pedia',
    city: settings.city.trim() || '[KOTA]',
  };
  const nextCertificates = current.certificates.map((c) => ({
    ...c,
    signatoryName: clean.signatoryName,
    signatoryRole: clean.signatoryRole,
    city: clean.city,
  }));
  return writeState({
    ...current,
    certificateSettings: clean,
    certificates: nextCertificates,
  });
}

export function computeAdminMetrics(state: PortalStoreState): AdminSummaryMetrics {
  const students = state.users.filter((u) => u.role === 'student');
  const paid = state.transactions.filter((t) => t.status === 'paid');
  const pending = state.transactions.filter((t) => t.status === 'pending');
  const failed = state.transactions.filter((t) => t.status === 'failed');
  const activeEnrollments = state.enrollments.filter((e) => hasPaidCourseAccess(state, e.userId, e.courseId)).length;

  return {
    totalStudents: students.length,
    activeEnrollments,
    totalTransactions: state.transactions.length,
    paidTransactions: paid.length,
    pendingTransactions: pending.length,
    failedTransactions: failed.length,
    totalRevenue: paid.reduce((sum, t) => sum + t.amount, 0),
    issuedCertificates: state.certificates.length,
  };
}
