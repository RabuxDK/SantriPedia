import { useEffect, useState } from 'react';
import { DEMO_ADMIN_ID } from '../../data/portalSeed';
import {
  createBanner,
  createCourse,
  deleteBanner,
  deleteCourse,
  deleteStudent,
  getPortalState,
  getSession,
  grantCourseAccessManually,
  reorderBanner,
  revokeCourseAccess,
  signInPlaceholder,
  signOutPortal,
  subscribePortalStore,
  updateBanner,
  updateCertificateSettings,
  updateCourse,
  updateStudentProfile,
  updateTransactionStatus,
} from '../../services/portalApi';
import type {
  BannerInput,
  CertificateSettings,
  CourseInput,
  IssuedCertificate,
  PortalStoreState,
  ProfileUpdateInput,
  TransactionStatus,
} from '../../types/portal';
import CertificateModal from './CertificateModal';
import { PortalIcons } from './PortalIcons';
import PortalShell, { type NavGroup } from './PortalShell';
import AdminOverviewView from './admin/AdminOverviewView';
import BannerManagerView from './admin/BannerManagerView';
import CertificateMonitorView from './admin/CertificateMonitorView';
import CourseManagerView from './admin/CourseManagerView';
import StudentManagerView from './admin/StudentManagerView';
import TransactionManagerView from './admin/TransactionManagerView';
import ProfileSettingsView from './student/ProfileSettingsView';

type AdminTab = 'overview' | 'banners' | 'courses' | 'students' | 'transactions' | 'certificates' | 'profile';

const TAB_TITLES: Record<AdminTab, string> = {
  overview: 'Ringkasan Admin',
  banners: 'Kelola Banner',
  courses: 'Kelola Kelas',
  students: 'Kelola Peserta',
  transactions: 'Kelola Transaksi',
  certificates: 'Sertifikat Terbit',
  profile: 'Profil & Pengaturan',
};

export default function AdminPortal() {
  const [hydrated, setHydrated] = useState(false);
  const [store, setStore] = useState<PortalStoreState>(() => getPortalState());
  const [adminId, setAdminId] = useState<string>(DEMO_ADMIN_ID);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [previewCert, setPreviewCert] = useState<IssuedCertificate | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const nextStore = getPortalState();
      setStore(nextStore);
      const currentSession = getSession();
      if (currentSession?.role === 'admin' && nextStore.users.some((u) => u.id === currentSession.userId)) {
        setAdminId(currentSession.userId);
      } else {
        const placeholder = signInPlaceholder('admin');
        setAdminId(placeholder.userId);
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
          Memuat Dashboard Admin Santri Pedia...
        </p>
      </div>
    );
  }

  const adminUser =
    store.users.find((u) => u.id === adminId) ??
    store.users.find((u) => u.role === 'admin') ??
    store.users[0];

  const pendingCount = store.transactions.filter((t) => t.status === 'pending').length;
  const activeBannerCount = (store.banners ?? []).filter((b) => b.active).length;

  const navGroups: NavGroup[] = [
    {
      label: 'Operasional',
      items: [
        { id: 'overview', label: 'Ringkasan', icon: PortalIcons.grid({ className: 'h-5 w-5' }) },
        {
          id: 'banners',
          label: 'Kelola Banner',
          icon: PortalIcons.image({ className: 'h-5 w-5' }),
          badge: activeBannerCount,
        },
        {
          id: 'transactions',
          label: 'Kelola Transaksi',
          icon: PortalIcons.receipt({ className: 'h-5 w-5' }),
          badge: pendingCount,
        },
      ],
    },
    {
      label: 'Kurikulum & Peserta',
      items: [
        {
          id: 'courses',
          label: 'Kelola Kelas',
          icon: PortalIcons.book({ className: 'h-5 w-5' }),
          badge: store.courses.length,
        },
        {
          id: 'students',
          label: 'Kelola Peserta',
          icon: PortalIcons.users({ className: 'h-5 w-5' }),
          badge: store.users.filter((u) => u.role === 'student').length,
        },
        {
          id: 'certificates',
          label: 'Sertifikat Terbit',
          icon: PortalIcons.award({ className: 'h-5 w-5' }),
          badge: store.certificates.length,
        },
      ],
    },
  ];

  const handleUpdateStatus = (transactionId: string, status: TransactionStatus) => {
    const next = updateTransactionStatus(transactionId, status);
    setStore(next);
    setToast(
      status === 'paid'
        ? 'Transaksi ditandai Berhasil. Akses video kelas untuk peserta otomatis terbuka.'
        : status === 'pending'
          ? 'Status transaksi diubah ke Pending.'
          : 'Status transaksi diubah menjadi Gagal.',
    );
  };

  const handleCreateCourse = (input: CourseInput) => {
    const next = createCourse(input);
    setStore(next);
    setToast(`Kelas "${input.title}" berhasil ditambahkan.`);
  };

  const handleUpdateCourse = (courseId: string, input: CourseInput) => {
    const next = updateCourse(courseId, input);
    setStore(next);
    setToast(`Perubahan kelas "${input.title}" berhasil disimpan.`);
  };

  const handleDeleteCourse = (courseId: string) => {
    const target = store.courses.find((c) => c.id === courseId);
    const next = deleteCourse(courseId);
    setStore(next);
    setToast(`Kelas "${target?.title ?? 'terpilih'}" berhasil dihapus.`);
  };

  const handleGrantCourse = (userId: string, courseId: string) => {
    const next = grantCourseAccessManually(userId, courseId);
    setStore(next);
    setToast('Akses kelas berhasil diaktifkan untuk peserta tersebut.');
  };

  const handleRevokeCourse = (userId: string, courseId: string) => {
    setStore(revokeCourseAccess(userId, courseId));
    setToast(`Akses "${store.courses.find((c) => c.id === courseId)?.title ?? 'kelas'}" dicabut.`);
  };

  const handleUpdateStudent = (userId: string, input: ProfileUpdateInput) => {
    setStore(updateStudentProfile(userId, input));
    setToast(`Data peserta "${input.name}" berhasil disimpan.`);
  };

  const handleDeleteStudent = (userId: string) => {
    const target = store.users.find((u) => u.id === userId);
    setStore(deleteStudent(userId));
    setToast(`Peserta "${target?.name ?? 'terpilih'}" berhasil dihapus.`);
  };

  const handleUpdateCertSettings = (settings: CertificateSettings) => {
    const next = updateCertificateSettings(settings);
    setStore(next);
  };

  const handleCreateBanner = (input: BannerInput) => {
    const next = createBanner(input);
    setStore(next);
    setToast(`Banner "${input.title}" berhasil ditambahkan.`);
  };

  const handleUpdateBanner = (bannerId: string, input: BannerInput) => {
    const next = updateBanner(bannerId, input);
    setStore(next);
    setToast(`Perubahan banner "${input.title}" berhasil disimpan.`);
  };

  const handleDeleteBanner = (bannerId: string) => {
    const target = (store.banners ?? []).find((b) => b.id === bannerId);
    const next = deleteBanner(bannerId);
    setStore(next);
    setToast(`Banner "${target?.title ?? 'terpilih'}" berhasil dihapus.`);
  };

  const handleReorderBanner = (bannerId: string, direction: 'up' | 'down') => {
    const next = reorderBanner(bannerId, direction);
    setStore(next);
  };

  const pageTitle = TAB_TITLES[activeTab];

  return (
    <>
      <PortalShell
        portalLabel="Dashboard Admin"
        portalSwitchHref="/dashboard"
        portalSwitchLabel="Buka Dashboard Peserta"
        userName={adminUser.name}
        userMeta={adminUser.email}
        groups={navGroups}
        activeId={activeTab}
        onSelect={(id) => setActiveTab(id as AdminTab)}
        onEditProfile={() => setActiveTab('profile')}
        onLogout={() => {
          signOutPortal();
          window.location.href = '/login';
        }}
        pageTitle={pageTitle}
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

        {activeTab === 'overview' && (
          <AdminOverviewView
            state={store}
            onNavigate={(tab) => setActiveTab(tab)}
            onUpdateTransactionStatus={handleUpdateStatus}
            onPreviewCertificate={(cert) => setPreviewCert(cert)}
          />
        )}

        {activeTab === 'banners' && (
          <BannerManagerView
            state={store}
            onCreate={handleCreateBanner}
            onUpdate={handleUpdateBanner}
            onDelete={handleDeleteBanner}
            onReorder={handleReorderBanner}
          />
        )}

        {activeTab === 'courses' && (
          <CourseManagerView
            state={store}
            onCreate={handleCreateCourse}
            onUpdate={handleUpdateCourse}
            onDelete={handleDeleteCourse}
          />
        )}

        {activeTab === 'students' && (
          <StudentManagerView
            state={store}
            onGrantCourse={handleGrantCourse}
            onRevokeCourse={handleRevokeCourse}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionManagerView state={store} onUpdateStatus={handleUpdateStatus} />
        )}

        {activeTab === 'certificates' && (
          <CertificateMonitorView
            state={store}
            onPreview={(cert) => setPreviewCert(cert)}
            onUpdateSettings={handleUpdateCertSettings}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSettingsView
            user={adminUser}
            roleLabel="Admin"
            onSaveProfile={(input) => {
              const next = updateStudentProfile(adminUser.id, input);
              setStore(next);
            }}
          />
        )}
      </PortalShell>

      <CertificateModal certificate={previewCert} onClose={() => setPreviewCert(null)} />
    </>
  );
}
