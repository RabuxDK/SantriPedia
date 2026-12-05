import { useEffect, useState } from 'react';
import { DEMO_STUDENT_ID } from '../../data/portalSeed';
import {
  createCheckoutTransaction,
  getPortalState,
  getSession,
  hasPaidCourseAccess,
  resetPortalDemoData,
  signInPlaceholder,
  signOutPortal,
  subscribePortalStore,
  toggleVideoWatched,
  updateStudentProfile,
  updateTransactionStatus,
} from '../../services/portalApi';
import type { IssuedCertificate, PaymentMethod, PortalStoreState, TransactionStatus } from '../../types/portal';
import CertificateModal from './CertificateModal';
import { PortalIcons } from './PortalIcons';
import PortalShell, { type NavGroup } from './PortalShell';
import CertificatesView from './student/CertificatesView';
import CoursePlayerView from './student/CoursePlayerView';
import MyCoursesView from './student/MyCoursesView';
import ProfileSettingsView from './student/ProfileSettingsView';
import TransactionsView from './student/TransactionsView';

type StudentTab = 'courses' | 'certificates' | 'transactions' | 'profile';

const TAB_COPY: Record<StudentTab, { title: string; subtitle: string }> = {
  courses: {
    title: 'Kelas Saya',
    subtitle: 'Daftar kelas yang sudah dibayar, pemutar video pembelajaran, dan progres belajar Anda.',
  },
  certificates: {
    title: 'Sertifikat Otomatis',
    subtitle: 'E-sertifikat terbit otomatis saat seluruh video kelas mencapai 100% dan siap diunduh.',
  },
  transactions: {
    title: 'Riwayat Transaksi',
    subtitle: 'Catatan pembelian kelas beserta status pembayaran dari payment gateway.',
  },
  profile: {
    title: 'Profil & Pengaturan Akun',
    subtitle: 'Kelola data diri untuk sertifikat dan pengaturan keamanan akun peserta.',
  },
};

export default function StudentPortal() {
  const [hydrated, setHydrated] = useState(false);
  const [store, setStore] = useState<PortalStoreState>(() => getPortalState());
  const [userId, setUserId] = useState<string>(DEMO_STUDENT_ID);
  const [activeTab, setActiveTab] = useState<StudentTab>('courses');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [previewCert, setPreviewCert] = useState<IssuedCertificate | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const nextStore = getPortalState();
      setStore(nextStore);
      const currentSession = getSession();
      if (currentSession?.role === 'student' && nextStore.users.some((u) => u.id === currentSession.userId)) {
        setUserId(currentSession.userId);
      } else {
        const placeholder = signInPlaceholder('student');
        setUserId(placeholder.userId);
      }
    };

    sync();
    setHydrated(true);
    return subscribePortalStore(sync);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#f4f9ff] p-6" role="status" aria-live="polite">
        <p className="rounded-[16px] border border-[#042c60]/12 bg-white px-6 py-4 text-sm font-bold text-[#042c60]">
          Memuat Dashboard Peserta Santri Pedia...
        </p>
      </div>
    );
  }

  const currentUser =
    store.users.find((u) => u.id === userId) ??
    store.users.find((u) => u.role === 'student') ??
    store.users[0];

  const myCertCount = store.certificates.filter((c) => c.userId === currentUser.id).length;
  const pendingTrxCount = store.transactions.filter(
    (t) => t.userId === currentUser.id && t.status === 'pending',
  ).length;
  const ownedCount = store.courses.filter((c) => hasPaidCourseAccess(store, currentUser.id, c.id)).length;

  const navGroups: NavGroup[] = [
    {
      label: 'Belajar',
      items: [
        {
          id: 'courses',
          label: 'Kelas Saya',
          icon: PortalIcons.book({ className: 'h-5 w-5' }),
          badge: ownedCount,
        },
        {
          id: 'certificates',
          label: 'Sertifikat',
          icon: PortalIcons.award({ className: 'h-5 w-5' }),
          badge: myCertCount,
        },
      ],
    },
    {
      label: 'Akun',
      items: [
        {
          id: 'transactions',
          label: 'Riwayat Transaksi',
          icon: PortalIcons.receipt({ className: 'h-5 w-5' }),
          badge: pendingTrxCount,
        },
        {
          id: 'profile',
          label: 'Profil & Pengaturan',
          icon: PortalIcons.user({ className: 'h-5 w-5' }),
        },
      ],
    },
  ];

  const selectedCourse = selectedCourseId ? store.courses.find((c) => c.id === selectedCourseId) ?? null : null;

  const handleToggleWatched = (courseId: string, videoId: string, forceWatched?: boolean) => {
    const result = toggleVideoWatched(currentUser.id, courseId, videoId, forceWatched);
    setStore(result.state);
    if (result.newlyIssued) {
      setToast(
        `Selamat! Progres 100% tercapai dan sertifikat ${result.newlyIssued.certificateNumber} telah diterbitkan.`,
      );
    }
  };

  const handleCheckout = (courseId: string, method: PaymentMethod, payImmediately: boolean) => {
    const res = createCheckoutTransaction(currentUser.id, courseId, method, payImmediately ? 'paid' : 'pending');
    setStore(res.state);
    if (res.transaction) {
      setToast(
        payImmediately
          ? `Pembayaran ${res.transaction.invoiceCode} berhasil disimulasikan. Akses video kelas sudah terbuka.`
          : `Tagihan ${res.transaction.invoiceCode} dibuat dengan status Pending.`,
      );
    }
  };

  const handleSimulatePayment = (transactionId: string, status: TransactionStatus) => {
    const next = updateTransactionStatus(transactionId, status);
    setStore(next);
    setToast(
      status === 'paid'
        ? 'Pembayaran berhasil disimulasikan. Kelas kini terbuka di menu Kelas Saya.'
        : 'Status transaksi diubah menjadi Gagal.',
    );
  };

  const pageMeta = selectedCourse
    ? { title: selectedCourse.title, subtitle: `${selectedCourse.category} · ${selectedCourse.format}` }
    : TAB_COPY[activeTab];

  return (
    <>
      <PortalShell
        portalLabel="Dashboard Peserta"
        portalSwitchHref="/admin"
        portalSwitchLabel="Buka Dashboard Admin"
        userName={currentUser.name}
        userMeta={currentUser.email}
        groups={navGroups}
        activeId={activeTab}
        onSelect={(id) => {
          setActiveTab(id as StudentTab);
          setSelectedCourseId(null);
        }}
        onResetDemo={() => {
          const fresh = resetPortalDemoData();
          setStore(fresh);
          setSelectedCourseId(null);
          setToast('Data contoh dikembalikan ke kondisi awal.');
        }}
        onLogout={() => {
          signOutPortal();
          window.location.href = '/login';
        }}
        pageTitle={pageMeta.title}
        pageSubtitle={pageMeta.subtitle}
      >
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 flex items-center justify-between gap-3 rounded-[14px] border border-[#0e603b]/30 bg-[#dff7ec] px-4 py-3 text-sm font-bold text-[#0e603b]"
          >
            <span className="flex items-center gap-2">
              {PortalIcons.checkCircle({ className: 'h-4 w-4 shrink-0' })}
              <span>{toast}</span>
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/60"
            >
              {PortalIcons.close({ className: 'h-4 w-4' })}
            </button>
          </div>
        )}

        {activeTab === 'courses' && !selectedCourse && (
          <MyCoursesView
            state={store}
            userId={currentUser.id}
            onOpenCourse={(id) => setSelectedCourseId(id)}
            onStartCheckout={handleCheckout}
            onGoTransactions={() => setActiveTab('transactions')}
          />
        )}

        {activeTab === 'courses' && selectedCourse && (
          <CoursePlayerView
            state={store}
            userId={currentUser.id}
            course={selectedCourse}
            onBack={() => setSelectedCourseId(null)}
            onToggleWatched={handleToggleWatched}
            onOpenCertificate={(cert) => setPreviewCert(cert)}
            onGoTransactions={() => {
              setSelectedCourseId(null);
              setActiveTab('transactions');
            }}
          />
        )}

        {activeTab === 'certificates' && (
          <CertificatesView
            state={store}
            userId={currentUser.id}
            onPreview={(cert) => setPreviewCert(cert)}
            onOpenCourse={(courseId) => {
              setActiveTab('courses');
              setSelectedCourseId(courseId);
            }}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsView
            state={store}
            userId={currentUser.id}
            onSimulatePayment={handleSimulatePayment}
            onOpenCourse={(courseId) => {
              setActiveTab('courses');
              setSelectedCourseId(courseId);
            }}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSettingsView
            user={currentUser}
            onSaveProfile={(input) => {
              const next = updateStudentProfile(currentUser.id, input);
              setStore(next);
            }}
          />
        )}
      </PortalShell>

      <CertificateModal certificate={previewCert} onClose={() => setPreviewCert(null)} />
    </>
  );
}
