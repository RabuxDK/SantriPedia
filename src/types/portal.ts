export type PortalRole = 'student' | 'admin';

export type TransactionStatus = 'paid' | 'pending' | 'failed';

export type CourseStatus = 'published' | 'draft';

export type CourseFormat = 'Video Eksklusif' | 'Live Zoom + Rekaman';

export type PaymentMethod = 'QRIS' | 'Virtual Account' | 'E-Wallet' | 'Transfer Bank';

export type BannerTargetType = 'course' | 'external';

export interface PromoBanner {
  id: string;
  title: string;
  imageUrl: string;
  targetType: BannerTargetType;
  targetCourseId: string | null;
  externalUrl: string;
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface BannerInput {
  title: string;
  imageUrl: string;
  targetType: BannerTargetType;
  targetCourseId: string | null;
  externalUrl: string;
  active: boolean;
}

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  city: string;
  role: PortalRole;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface CourseVideo {
  id: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string | null;
  durationLabel: string;
  description?: string;
  section?: string;
  isQuiz?: boolean;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  quizQuestions?: QuizQuestion[];
  order: number;
}

export interface PortalCourse {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: string;
  format: CourseFormat;
  price: number;
  schedule: string;
  description: string;
  youtubePlaylistUrl: string;
  introTitle?: string;
  coverImage: string;
  status: CourseStatus;
  videos: CourseVideo[];
  createdAt: string;
  updatedAt: string;
}

export interface PortalTransaction {
  id: string;
  invoiceCode: string;
  userId: string;
  courseId: string;
  amount: number;
  status: TransactionStatus;
  gatewayProvider: string;
  paymentMethod: PaymentMethod;
  gatewayRef: string;
  createdAt: string;
  paidAt: string | null;
}

export interface EnrollmentRecord {
  id: string;
  userId: string;
  courseId: string;
  transactionId: string | null;
  unlockedAt: string;
  watchedVideoIds: string[];
  lastWatchedVideoId: string | null;
  completedAt: string | null;
}

export interface CertificateSettings {
  signatoryName: string;
  signatoryRole: string;
  city: string;
}

export interface IssuedCertificate {
  id: string;
  certificateNumber: string;
  userId: string;
  courseId: string;
  participantName: string;
  courseTitle: string;
  totalVideos: number;
  issuedAt: string;
  signatoryName: string;
  signatoryRole: string;
  city: string;
}

export interface PortalSession {
  userId: string;
  role: PortalRole;
  signedInAt: string;
  isPlaceholder: boolean;
}

export interface PortalStoreState {
  version: number;
  users: PortalUser[];
  courses: PortalCourse[];
  banners: PromoBanner[];
  transactions: PortalTransaction[];
  enrollments: EnrollmentRecord[];
  certificates: IssuedCertificate[];
  certificateSettings: CertificateSettings;
}

export interface CourseInput {
  title: string;
  category: string;
  level: string;
  format: CourseFormat;
  price: number;
  schedule: string;
  description: string;
  youtubePlaylistUrl: string;
  introTitle?: string;
  coverImage: string;
  status: CourseStatus;
  videos: Array<{
    id?: string;
    title: string;
    youtubeUrl: string;
    durationLabel: string;
    description?: string;
    section?: string;
    isQuiz?: boolean;
    quizQuestions?: QuizQuestion[];
  }>;
}

export interface ProfileUpdateInput {
  name: string;
  email: string;
  whatsapp: string;
  city: string;
}

export interface AdminSummaryMetrics {
  totalStudents: number;
  activeEnrollments: number;
  totalTransactions: number;
  paidTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;
  totalRevenue: number;
  issuedCertificates: number;
}
