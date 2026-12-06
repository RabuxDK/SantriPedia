import { useEffect, useState } from 'react';
import { DEMO_STUDENT_ID } from '../../data/portalSeed';
import {
  createBatchCheckoutTransactions,
  getPortalState,
  getSession,
  hasPaidCourseAccess,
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
import CartDrawer from './student/CartDrawer';
import CertificatesView from './student/CertificatesView';
import CoursePlayerView from './student/CoursePlayerView';
import MyCoursesView from './student/MyCoursesView';
import ProfileSettingsView from './student/ProfileSettingsView';
import StudentHomeView from './student/StudentHomeView';
import CourseDetailView from './student/CourseDetailView';
import TransactionsView from './student/TransactionsView';

type StudentTab = 'home' | 'courses' | 'certificates' | 'transactions' | 'profile';

const CART_STORAGE_KEY = 'santripedia_cart_v1';

const TAB_TITLES: Record<StudentTab, string> = {
  home: 'Home',
  courses: 'Kelas Saya',
  certificates: 'Sertifikat',
  transactions: 'Riwayat Transaksi',
  profile: 'Profil & Pengaturan',
};

function readStoredCart(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export default function StudentPortal() {
  const [hydrated, setHydrated] = useState(false);
  const [store, setStore] = useState<PortalStoreState>(() => getPortalState());
  const [userId, setUserId] = useState<string>(DEMO_STUDENT_ID);
  const [activeTab, setActiveTab] = useState<StudentTab>('home');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [detailCourseId, setDetailCourseId] = useState<string | null>(null);
  const [cartCourseIds, setCartCourseIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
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
    setCartCourseIds(readStoredCart());
    setHydrated(true);
    return subscribePortalStore(sync);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartCourseIds));
  }, [cartCourseIds, hydrated]);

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

  const publishedCourses = store.courses.filter((c) => c.status === 'published');
  const validCartCourses = cartCourseIds
    .map((id) => publishedCourses.find((c) => c.id === id))
    .filter((course): course is NonNullable<typeof course> => {
      if (!course) return false;
      return !hasPaidCourseAccess(store, currentUser.id, course.id);
    });
  const validCartIds = validCartCourses.map((c) => c.id);

  const myCertCount = store.certificates.filter((c) => c.userId === currentUser.id).length;
  const pendingTrxCount = store.transactions.filter(
    (t) => t.userId === currentUser.id && t.status === 'pending',
  ).length;
  const ownedCount = publishedCourses.filter((c) => hasPaidCourseAccess(store, currentUser.id, c.id)).length;

  const navGroups: NavGroup[] = [
    {
      label: 'Belajar',
      items: [
        {
          id: 'home',
          label: 'Home',
          icon: PortalIcons.home({ className: 'h-5 w-5' }),
        },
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

  const handleAddToCart = (courseId: string) => {
    const target = publishedCourses.find((c) => c.id === courseId);
    if (!target || hasPaidCourseAccess(store, currentUser.id, courseId)) return;
    setCartCourseIds((prev) => (prev.includes(courseId) ? prev : [...prev, courseId]));
    setToast(`"${target.title}" ditambahkan ke keranjang.`);
  };

  const handleRemoveFromCart = (courseId: string) => {
    setCartCourseIds((prev) => prev.filter((id) => id !== courseId));
  };

  const handleBuyNow = (courseId: string) => {
    if (!hasPaidCourseAccess(store, currentUser.id, courseId)) {
      setCartCourseIds((prev) => (prev.includes(courseId) ? prev : [...prev, courseId]));
    }
    setCartOpen(true);
  };

  const handleCartCheckout = (method: PaymentMethod, payImmediately: boolean) => {
    if (validCartIds.length === 0) return;
    const res = createBatchCheckoutTransactions(
      currentUser.id,
      validCartIds,
      method,
      payImmediately ? 'paid' : 'pending',
    );
    setStore(res.state);
    setCartCourseIds([]);
    setCartOpen(false);
    if (res.transactions.length > 0) {
      const codes = res.transactions.map((t) => t.invoiceCode).join(', ');
      setToast(
        payImmediately
          ? `Pembayaran ${codes} berhasil. Akses kelas kini terbuka di menu Kelas Saya dan Lanjutkan Kelas.`
          : `Tagihan ${codes} dibuat dengan status Pending di Riwayat Transaksi.`,
      );
    }
  };

  const handleBrowseProducts = () => {
    setCartOpen(false);
    setSelectedCourseId(null);
    setActiveTab('home');
    window.setTimeout(() => {
      document.getElementById('produk-kelas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleSimulatePayment = (transactionId: string, status: TransactionStatus) => {
    const next = updateTransactionStatus(transactionId, status);
    setStore(next);
    setToast(
      status === 'paid'
        ? 'Pembayaran berhasil. Kelas kini terbuka di menu Kelas Saya.'
        : 'Status transaksi diubah menjadi Gagal.',
    );
  };

  const pageTitle = selectedCourse ? selectedCourse.title : TAB_TITLES[activeTab];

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
        showCart
        cartCount={validCartCourses.length}
        onOpenCart={() => setCartOpen(true)}
        onEditProfile={() => {
          setSelectedCourseId(null);
          setActiveTab('profile');
        }}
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

        {selectedCourse ? (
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
        ) : (
          <>
            {activeTab === 'home' && detailCourseId ? (
              (() => {
                const detailCourse = store.courses.find((c) => c.id === detailCourseId);
                if (!detailCourse) {
                  setDetailCourseId(null);
                  return null;
                }
                const hasPending = store.transactions.some(
                  (t) => t.userId === currentUser.id && t.courseId === detailCourse.id && t.status === 'pending',
                );
                return (
                  <CourseDetailView
                    state={store}
                    userId={currentUser.id}
                    course={detailCourse}
                    inCart={validCartIds.includes(detailCourse.id)}
                    hasPendingTransaction={hasPending}
                    onBack={() => setDetailCourseId(null)}
                    onOpenCourse={(id) => {
                      setDetailCourseId(null);
                      setSelectedCourseId(id);
                    }}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onOpenCart={() => setCartOpen(true)}
                    onGoTransactions={() => {
                      setDetailCourseId(null);
                      setActiveTab('transactions');
                    }}
                  />
                );
              })()
            ) : activeTab === 'home' && (
              <StudentHomeView
                state={store}
                userId={currentUser.id}
                cartCourseIds={validCartIds}
                onOpenCourse={(id) => setSelectedCourseId(id)}
                onViewDetail={(id) => setDetailCourseId(id)}
                onAddToCart={handleAddToCart}
                onRemoveFromCart={handleRemoveFromCart}
                onBuyNow={handleBuyNow}
                onOpenCart={() => setCartOpen(true)}
                onGoMyCourses={() => setActiveTab('courses')}
                onGoTransactions={() => setActiveTab('transactions')}
              />
            )}

            {activeTab === 'courses' && detailCourseId ? (
              (() => {
                const detailCourse = store.courses.find((c) => c.id === detailCourseId);
                if (!detailCourse) {
                  setDetailCourseId(null);
                  return null;
                }
                const hasPending = store.transactions.some(
                  (t) => t.userId === currentUser.id && t.courseId === detailCourse.id && t.status === 'pending',
                );
                return (
                  <CourseDetailView
                    state={store}
                    userId={currentUser.id}
                    course={detailCourse}
                    inCart={validCartIds.includes(detailCourse.id)}
                    hasPendingTransaction={hasPending}
                    onBack={() => setDetailCourseId(null)}
                    onOpenCourse={(id) => {
                      setDetailCourseId(null);
                      setSelectedCourseId(id);
                    }}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onOpenCart={() => setCartOpen(true)}
                    onGoTransactions={() => {
                      setDetailCourseId(null);
                      setActiveTab('transactions');
                    }}
                  />
                );
              })()
            ) : activeTab === 'courses' && (
              <MyCoursesView
                state={store}
                userId={currentUser.id}
                onOpenCourse={(id) => setSelectedCourseId(id)}
                onViewDetail={(id) => setDetailCourseId(id)}
                onPreviewCertificate={(cert) => setPreviewCert(cert)}
                onBrowseProducts={handleBrowseProducts}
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
          </>
        )}
      </PortalShell>

      <CartDrawer
        open={cartOpen}
        items={validCartCourses}
        onClose={() => setCartOpen(false)}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleCartCheckout}
        onBrowseProducts={handleBrowseProducts}
      />

      <CertificateModal certificate={previewCert} onClose={() => setPreviewCert(null)} />
    </>
  );
}
