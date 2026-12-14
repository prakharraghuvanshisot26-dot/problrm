export type SkillCategory =
  | 'Programming'
  | 'Web Development'
  | 'Artificial Intelligence'
  | 'Graphic Design'
  | 'UI/UX Design'
  | 'Video Editing'
  | 'Photography'
  | 'Public Speaking'
  | 'Communication'
  | 'Mathematics'
  | 'Languages'
  | 'Music'
  | 'Business';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType = 'Booking' | 'Refund' | 'Earning';

export interface Member {
  id: string;
  name: string;
  avatar: string;
  role: string;
  bio: string;
  skills: string[];
  startingCredits: number;
  balance: number;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  duration: SessionDuration;
  creditCost: number;
  averageRating: number;
  reviewCount: number;
  baseRatingSum: number;
  baseReviewCount: number;
  createdAt: string;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  bookingId: string | null;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  startTime: string;
  endTime: string;
  duration: SessionDuration;
  credits: number;
  status: BookingStatus;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
  refundAmount?: number;
}

export interface Transaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number;
  bookingId: string;
  description: string;
  createdAt: string;
}

export interface ReserveLedgerEntry {
  id: string;
  bookingId: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface Rating {
  id: string;
  bookingId: string;
  offerId: string;
  learnerId: string;
  mentorId: string;
  stars: number;
  comment: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  memberId: string;
  title: string;
  message: string;
  type: 'booking' | 'cancellation' | 'completion' | 'rating' | 'info';
  read: boolean;
  createdAt: string;
}

export interface SkillSwapState {
  version: number;
  currentMemberId: string;
  nextBookingSeq: number;
  nextTxSeq: number;
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  transactions: Transaction[];
  reserveLedger: ReserveLedgerEntry[];
  ratings: Rating[];
  notifications: NotificationItem[];
}

export interface ServiceResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}
